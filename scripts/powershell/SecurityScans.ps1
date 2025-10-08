$ATHENA_DAST_SCAN_SERVER_URI = "https://netsparkweb101.corp.athenahealth.com"

# Creates a credential object for use with the Invicti API
function GetInvictiCredential {
    PXS-ValidateDirectory
    if (!$ENV:INVICTI_API_CREDS_USR -or !$ENV:INVICTI_API_CREDS_PSW) {
        throw "Required environment variables INVICTI_API_CREDS_USR and INVICTI_API_CREDS_PSW are missing."
    }
    $secureApiKey = ConvertTo-SecureString $ENV:INVICTI_API_CREDS_PSW -AsPlainText -Force
    $credential = New-Object System.Management.Automation.PSCredential ($ENV:INVICTI_API_CREDS_USR, $secureApiKey)
    return $credential
}

# Gets an Okta token for the configured environment
function GetOktaToken {
    PXS-ValidateDirectory
    $config = PX-GetEnvironmentConfig
    $lowerEnvType = $config.EnvironmentType.ToString().ToLower()

    $jsonParams = Get-Content -Raw "$PX_CLOUDFORMATION_DIR/parameters/environment/parameters.$lowerEnvType.json" | ConvertFrom-Json
    $hashParams = $jsonParams | % { @{ $_.ParameterKey = $_.ParameterValue } }

    $oktaUri = $hashParams.OktaHost + "/v1/token"
    $clientId = $hashParams.OktaServiceClient
    $clientSecret = (Get-SECSecretValue `
        -SecretId "/px/$PX_REPO_ABBR/$lowerEnvType" `
        -Select SecretString `
        | ConvertFrom-Json)."uiam.client.secret"

    $oktaResponse = Invoke-RestMethod `
        -Method Post `
        -Uri $oktaUri `
        -ContentType "application/x-www-form-urlencoded" `
        -Body @{
            grant_type = "client_credentials";
            scope = "athena/service/PatientExperience.OIDC.Token.create athena/service/PatientExperience.OIDC.Token.read";
            client_id = $clientId;
            client_secret = $clientSecret;
        }

    return $oktaResponse.access_token
}

# Gets the GraphQL schema in json format via introspection
function GetGraphQLSchema {
    param(
        [Parameter(Mandatory = $true)]
        [string] $OktaToken,

        [Parameter(Mandatory = $true)]
        [string] $GraphQLUrl,

        [Parameter(Mandatory = $true)]
        [string] $AppSyncApiKey
    )
    PXS-ValidateDirectory
    $config = PX-GetEnvironmentConfig
    $lowerEnvType = $config.EnvironmentType.ToString().ToLower()

    $jsonParams = Get-Content -Raw "$PX_CLOUDFORMATION_DIR/parameters/environment/parameters.$lowerEnvType.json" | ConvertFrom-Json
    $hashParams = $jsonParams | % { @{ $_.ParameterKey = $_.ParameterValue } }

    $pxoidcUri = $hashParams.PXJwtHost + "/token/create"
    $expireTime = Get-Date (Get-Date).AddMinutes(5) -Format o -AsUTC
    $pxodicBody = '{"expiry": "' + $expireTime + '", "claimInfo": {"ContextId": ["432"]}}'

    # Get PXOIDC Token
    $pxoidcResponse = Invoke-RestMethod `
        -Method Post `
        -Uri $pxoidcUri `
        -Authentication Bearer `
        -Token (ConvertTo-SecureString $OktaToken -AsPlainText -Force) `
        -ContentType 'application/json' `
        -Body $pxodicBody

    $introspectionQueryBody = '{"query":"{ __schema { queryType { name description }, mutationType { name description }, types { name description kind name description fields { description deprecationReason name args { name description type { kind name description } defaultValue } type { name description kind ofType { name description kind } } } } } }"}'

    # Get the GraphQL schema via introspection
    $graphQLResponse = Invoke-RestMethod `
        -Method Post `
        -Uri $GraphQLUrl `
        -Authentication Bearer `
        -Token (ConvertTo-SecureString $pxoidcResponse.access_token -AsPlainText -Force) `
        -ContentType 'application/json' `
        -Headers @{
            "x-api-key" = $AppSyncApiKey;
            Origin = "test.athenahealth.com";
        } `
        -Body $introspectionQueryBody

    return $graphQLResponse | ConvertTo-Json -Depth 10 -Compress
}

# Updates the ScanProfile model's pre-request script by updating the injectedOktaToken
function UpdatePreRequestScriptOktaToken {
    param(
        [Parameter(Mandatory = $true)]
        [object] $ScanProfileModel,

        [Parameter(Mandatory = $true)]
        [string] $OktaToken
    )
    PXS-ValidateDirectory
    $regex = "(?im)^.*var injectedOktaToken\s?=.*$"
    $replacementValue = "    var injectedOktaToken = ""$OktaToken"";"

    $scriptContent = $scanProfileModel.PreRequestScriptSetting.Content
    $scanProfileModel.PreRequestScriptSetting.Content = $scriptContent -replace $regex, $replacementValue

    return $ScanProfileModel
}

# Updates the ScanProfile model's pre-request script by updating the x-api-key header
function UpdatePreRequestScriptAppSyncApiKey {
    param(
        [Parameter(Mandatory = $true)]
        [object] $ScanProfileModel,

        [Parameter(Mandatory = $true)]
        [string] $AppSyncApiKey
    )
    PXS-ValidateDirectory
    $regex = "(?im)^.*request\.headers\[['""]x-api-key['""]\]\s?=.*$"
    $replacementValue = "request.headers[""x-api-key""] = ""$AppSyncApiKey"";"

    $scriptContent = $scanProfileModel.PreRequestScriptSetting.Content
    if ($scriptContent -match $regex) {
        # Existing header found, update
        $scanProfileModel.PreRequestScriptSetting.Content = $scriptContent -replace $regex, $replacementValue
    } else {
        # No existing header found, add
        $commentLine = "// x-api-key will be dynamically updated via API by the DastScan pipeline"
        $scanProfileModel.PreRequestScriptSetting.Content += "`n" + $commentLine
        $scanProfileModel.PreRequestScriptSetting.Content += "`n" + $replacementValue
    }

    return $ScanProfileModel
}

# Updates a ScanProfile model's ImportedFiles by adding/updating the specified file content
function UpdateInvictiScanProfileImportedFile {
    param(
        [Parameter(Mandatory = $true)]
        [object] $ScanProfileModel,

        [Parameter(Mandatory = $true)]
        [string] $Content,

        [Parameter(Mandatory = $true)]
        [string] $FileName,

        [Parameter(Mandatory = $true)]
        [string] $FileType
    )
    PXS-ValidateDirectory

    Write-Host "Updating ScanProfile model with imported file ""$FileName"""

    # Set the property if it's missing
    if ($ScanProfileModel.PSobject.Properties.name -notcontains "ImportedFiles") {
        $ScanProfileModel | Add-Member -NotePropertyName "ImportedFiles" -NotePropertyValue @()
    }

    # Populate the object if it's missing
    if ($ScanProfileModel.ImportedFiles.FileName -notcontains $FileName) {
        $ScanProfileModel.ImportedFiles += (New-Object PSObject -Property @{
            Content = "";
            FileName = $FileName;
            ImporterType = $FileType;
        })
    }

    # Encode & set the content
    $contentBytes = [System.Text.Encoding]::UTF8.GetBytes($Content)
    $encodedContent =[Convert]::ToBase64String($contentBytes)
    ($ScanProfileModel.ImportedFiles | Where-Object { $_.FileName -eq $FileName })[0].Content = $encodedContent

    return $ScanProfileModel
}

function GetInvictiScanProfile {
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProfileId
    )
    Write-Host "Getting ScanProfile model from Invicti"
    $getScanProfileURI = "$ATHENA_DAST_SCAN_SERVER_URI/api/1.0/scanprofiles/get/$ProfileId"
    $scanProfileModel = Invoke-RestMethod `
        -Method Get `
        -Uri $getScanProfileURI `
        -Authentication Basic `
        -Credential (GetInvictiCredential)

    return $scanProfileModel
}

function UpdateInvictiScanProfile {
    param(
        [Parameter(Mandatory = $true)]
        [object] $ScanProfileModel
    )
    Write-Host "Pushing updated ScanProfile model to Invicti"
    $updateScanProfileURI = "$ATHENA_DAST_SCAN_SERVER_URI/api/1.0/scanprofiles/update"
    $updateResponse = Invoke-RestMethod `
        -Method Post `
        -Uri $updateScanProfileURI `
        -Authentication Basic `
        -Credential (GetInvictiCredential) `
        -ContentType 'application/json' `
        -Body (ConvertTo-Json -Depth 10 $scanProfileModel)

    return $updateResponse
}

function PXS-UpdateInvictiGraphQLApiScanProfile {
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProfileId
    )
    PXS-ValidateDirectory

    Write-Host "Updating GraphQL API scan profile with profileId = $ProfileId"

    $scanProfileModel = GetInvictiScanProfile -ProfileId $ProfileId

    # Confirm valid profile is being used
    if ($scanProfileModel.TargetURI -notlike "*-apigql-*") {
        throw "Method intended for GraphQL API may be targeting Java API"
    }

    Write-Host "Updating API definitions for the scan profile"
    $stackOutputs = GetStackOutputs
    $appSyncApiKey = $stackOutputs.AppSyncApiKey
    $oktaToken = GetOktaToken

    $gqlSchema = GetGraphQLSchema `
        -OktaToken $oktaToken `
        -GraphQLUrl $stackOutputs.ApiGraphQLUrl `
        -AppSyncApiKey $appSyncApiKey

    # Update the model
    $scanProfileModel = UpdateInvictiScanProfileImportedFile `
        -ScanProfileModel $scanProfileModel `
        -Content $gqlSchema `
        -FileName "$PX_REPO_ABBR-graphql-api-schema.json" `
        -FileType "GraphQl"

    # Inject a fresh Okta token
    $scanProfileModel = UpdatePreRequestScriptOktaToken `
        -ScanProfileModel $scanProfileModel `
        -OktaToken $oktaToken

    # Inject the x-api-key
    $scanProfileModel = UpdatePreRequestScriptAppSyncApiKey `
        -ScanProfileModel $scanProfileModel `
        -AppSyncApiKey $appSyncApiKey

    $updateResponse = UpdateInvictiScanProfile -ScanProfileModel $scanProfileModel
}

function PXS-UpdateInvictiJavaApiScanProfile {
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProfileId
    )
    PXS-ValidateDirectory

    Write-Host "Updating Java API scan profile with profileId = $ProfileId"

    $scanProfileModel = GetInvictiScanProfile -ProfileId $ProfileId

    # Confirm valid profile is being used
    if ($scanProfileModel.TargetURI -like "*-apigql-*") {
        throw "Method intended for Java API may be targeting GraphQL API"
    }

    Write-Host "Updating API definitions for the scan profile"
    $stackOutputs = GetStackOutputs
    $javaApiDocsURL = "https://" + $stackOutputs.ApiAppDNS + "/api-docs"
    $javaApiDocsContent = (Invoke-WebRequest `
        -Method Get `
        -Uri $javaApiDocsURL).Content

    # Update the model
    $scanProfileModel = UpdateInvictiScanProfileImportedFile `
        -ScanProfileModel $scanProfileModel `
        -Content $javaApiDocsContent `
        -FileName "$PX_REPO_ABBR-java-openapi-docs.json" `
        -FileType "Swagger"

    # Inject a fresh Okta token
    $scanProfileModel = UpdatePreRequestScriptOktaToken `
        -ScanProfileModel $scanProfileModel `
        -OktaToken (GetOktaToken)

    $updateResponse = UpdateInvictiScanProfile -ScanProfileModel $scanProfileModel
}
