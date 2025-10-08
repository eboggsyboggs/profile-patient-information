. "$PSScriptRoot/EnvironmentConfig.ps1"

Import-Module AWS.Tools.CloudFormation
Import-Module AWS.Tools.CloudFront
Import-Module AWS.Tools.CloudWatch
Import-Module AWS.Tools.CloudWatchLogs
Import-Module AWS.Tools.EC2
Import-Module AWS.Tools.ECR
Import-Module AWS.Tools.IdentityManagement
Import-Module AWS.Tools.KeyManagementService
Import-Module AWS.Tools.Lambda
Import-Module AWS.Tools.S3
Import-Module AWS.Tools.SecretsManager
Import-Module AWS.Tools.SecurityToken

<#
.DESCRIPTION
  Wrapper for Wait-CFNDeploy that retrys if a throttling error occurs.
#>
function PXS-WaitForUpdateWithRetry {
    param(
        [Parameter(Mandatory = $true)]
        [Amazon.CloudFormation.StackStatus] $TargetStatus,

        [Parameter(Mandatory = $true)]
        [Amazon.CloudFormation.StackStatus] $ErrorStatus,

        [Parameter(Mandatory = $false)]
        [string] $StackName,

        [Parameter(Mandatory = $false)]
        [int] $Timeout = 60 * 20
    )
    PXS-ValidateDirectory

    if (!$StackName) {
        $StackName = PXS-GetStackName
    }

    $retry = $false;

    do {
        $retry = $false;
        try {
            $stack = Wait-CFNStack -StackName $StackName -Status @($TargetStatus, $ErrorStatus) -Timeout $Timeout
        }
        catch {
            Write-Host -ForegroundColor Red "Wait Failed!"
            if ($_.Exception.Message -eq "Rate exceeded") {
                Write-Host -ForegroundColor Red "Wait failed due to rate limit - retrying after 30 seconds";
                $retry = $true;
                Start-Sleep -Seconds 30
            }
            else {
                throw $_.Exception
            }
        }

    } while ($retry)

    if ($stack -ne $null -and $stack.StackStatus -eq $ErrorStatus) {
        Write-Host -ForegroundColor Red "Wait Failed due to reaching error state $ErrorStatus! Errors from child stacks can be seen below:"
        $errors = PXS-GetChildStackErrors -StackName $StackName
        $errors | Format-Table -Property StackName,LogicalResourceId,ResourceStatus,ResourceStatusReason -AutoSize -Wrap | Out-String -Width 150 | Write-Host -ForegroundColor Red
        Write-Host -ForegroundColor Red "If the root cause error can not be seen in the above list, please reference https://athenaconfluence.athenahealth.com/display/PATX/CloudFormation+Error+Investigations for further investigation"
        throw "$($stack.Name) failed to reach state $TargetStatus, instead reached $ErrorStatus"
    }
}

<#
.DESCRIPTION
  Wraps AWS Get-CFNStack function to catch "Rate exceeded" error and automatically retry
#>
function PXS-GetCFNStackWithRetry {
    param(
        [Parameter(Mandatory = $false)]
        [string] $StackName
    )
    PXS-ValidateDirectory

    $retry = $false;

    do {
        $retry = $false;
        try {
            return $StackName ? (Get-CFNStack -StackName $StackName) : (Get-CFNStack)
        }
        catch {
            Write-Host -ForegroundColor Red "Get Failed!"
            if ($_.Exception.Message -eq "Rate exceeded") {
                Write-Host -ForegroundColor Red "Get failed due to rate limit - retrying after 30 seconds";
                $retry = $true;
                Start-Sleep -Seconds 30
            }
            else {
                throw $_.Exception
            }
        }

    } while ($retry)
}

<#
.DESCRIPTION
  CloudFront has a rough update call - centralizing it here.
#>
function PXS-UpdateCDNConfig {
    param(
        [Parameter(Mandatory = $true)]
        [string] $Id,

        [Parameter(Mandatory = $true)]
        [string] $ETag,

        [Parameter(Mandatory = $true)]
        [Amazon.CloudFront.Model.DistributionConfig] $Config
    )
    PXS-ValidateDirectory

    Update-CFDistribution `
        -Id $Id `
        -IfMatch $Etag `
        -ViewerCertificate_ACMCertificateArn $Config.ViewerCertificate.ACMCertificateArn `
        -Logging_Bucket $Config.Logging.Bucket `
        -DefaultCacheBehavior_CachePolicyId $Config.DefaultCacheBehavior.CachePolicyId `
        -DistributionConfig_CallerReference $Config.CallerReference `
        -ViewerCertificate_CloudFrontDefaultCertificate $Config.ViewerCertificate.CloudFrontDefaultCertificate `
        -DistributionConfig_Comment $Config.Comment `
        -DefaultCacheBehavior_Compress $Config.DefaultCacheBehavior.Compress `
        -DistributionConfig_DefaultRootObject $Config.DefaultRootObject `
        -TrustedSigners_Enabled $Config.DefaultCacheBehavior.TrustedSigners.Enabled `
        -DistributionConfig_Enabled $Config.Enabled `
        -Logging_Enabled $Config.Logging.Enabled `
        -DefaultCacheBehavior_FieldLevelEncryptionId $Config.DefaultCacheBehavior.FieldLevelEncryptionId `
        -Cookies_Forward $Config.DefaultCacheBehavior.ForwardedValues.Cookies.Forward `
        -DistributionConfig_HttpVersion $Config.HttpVersion `
        -ViewerCertificate_IAMCertificateId $Config.ViewerCertificate.IAMCertificateId `
        -Logging_IncludeCookie $Config.Logging.IncludeCookies `
        -DistributionConfig_IsIPV6Enabled $Config.IsIPV6Enabled `
        -Aliases_Item $Config.Aliases.Items `
        -CacheBehaviors_Item $Config.CacheBehaviors.Items `
        -CustomErrorResponses_Item $Config.CustomErrorResponses.Items `
        -CachedMethods_Item $Config.DefaultCacheBehavior.AllowedMethods.CachedMethods.Items `
        -AllowedMethods_Item $Config.DefaultCacheBehavior.AllowedMethods.Items `
        -WhitelistedNames_Item $Config.DefaultCacheBehavior.ForwardedValues.Cookies.WhitelistedNames.Items `
        -Headers_Item $Config.DefaultCacheBehavior.ForwardedValues.Headers.Items `
        -QueryStringCacheKeys_Item $Config.DefaultCacheBehavior.ForwardedValues.QueryStringCacheKeys.Items `
        -LambdaFunctionAssociations_Item $Config.DefaultCacheBehavior.LambdaFunctionAssociations.Items `
        -TrustedSigners_Item $Config.DefaultCacheBehavior.TrustedSigners.Items `
        -OriginGroups_Item $Config.OriginGroups.Items `
        -Origins_Item $Config.Origins.Items `
        -GeoRestriction_Item $Config.Restrictions.GeoRestriction.Items `
        -ViewerCertificate_MinimumProtocolVersion $Config.ViewerCertificate.MinimumProtocolVersion `
        -DefaultCacheBehavior_OriginRequestPolicyId $Config.DefaultCacheBehavior.OriginRequestPolicyId `
        -Logging_Prefix $Config.Logging.Prefix `
        -DistributionConfig_PriceClass $Config.PriceClass `
        -Aliases_Quantity $Config.Aliases.Quantity `
        -CacheBehaviors_Quantity $Config.CacheBehaviors.Quantity `
        -CustomErrorResponses_Quantity $Config.CustomErrorResponses.Quantity `
        -CachedMethods_Quantity $Config.DefaultCacheBehavior.AllowedMethods.CachedMethods.Quantity `
        -AllowedMethods_Quantity $Config.DefaultCacheBehavior.AllowedMethods.Quantity `
        -WhitelistedNames_Quantity $Config.DefaultCacheBehavior.ForwardedValues.Cookies.WhitelistedNames.Quantity `
        -Headers_Quantity $Config.DefaultCacheBehavior.ForwardedValues.Headers.Quantity `
        -QueryStringCacheKeys_Quantity $Config.DefaultCacheBehavior.ForwardedValues.QueryStringCacheKeys.Quantity `
        -LambdaFunctionAssociations_Quantity $Config.DefaultCacheBehavior.LambdaFunctionAssociations.Quantity `
        -TrustedSigners_Quantity $Config.DefaultCacheBehavior.TrustedSigners.Quantity `
        -OriginGroups_Quantity $Config.OriginGroups.Quantity `
        -Origins_Quantity $Config.Origins.Quantity `
        -GeoRestriction_Quantity $Config.Restrictions.GeoRestriction.Quantity `
        -ForwardedValues_QueryString $Config.DefaultCacheBehavior.ForwardedValues.QueryString `
        -DefaultCacheBehavior_RealtimeLogConfigArn $Config.DefaultCacheBehavior.RealtimeLogConfigArn `
        -GeoRestriction_RestrictionType $Config.Restrictions.GeoRestriction.RestrictionType `
        -DefaultCacheBehavior_SmoothStreaming $Config.DefaultCacheBehavior.SmoothStreaming `
        -ViewerCertificate_SSLSupportMethod $Config.ViewerCertificate.SSLSupportMethod `
        -DefaultCacheBehavior_TargetOriginId $Config.DefaultCacheBehavior.TargetOriginId `
        -DefaultCacheBehavior_ViewerProtocolPolicy $Config.DefaultCacheBehavior.ViewerProtocolPolicy `
        -DistributionConfig_WebACLId $Config.WebACLId `
        -DefaultCacheBehavior_DefaultTTL  $Config.DefaultCacheBehavior.DefaultTTL `
        -DefaultCacheBehavior_MaxTTL $Config.DefaultCacheBehavior.MaxTTL `
        -DefaultCacheBehavior_MinTTL $Config.DefaultCacheBehavior.MinTTL
}

<#
.DESCRIPTION
  Return stack output as hash table.
#>
function GetStackOutputs {
    param (
        [Parameter(Mandatory = $false)]
        $stack,

        [Parameter(Mandatory = $false)]
        [string] $EnvKey
    )
    PXS-ValidateDirectory

    if (!$stack) {
        if (!$EnvKey) {
            $EnvKey = PXS-GetEnvironmentKey
        }

        $stack = PXS-GetStack -EnvKey $EnvKey
    }

    return $stack.Outputs | % { @{ $_.OutputKey = $_.OutputValue; } };
}

function GetTagsFromStackAsHash {
    param (
        [Parameter(Mandatory = $true)]
        $stack
    )
    PXS-ValidateDirectory
    return $stack.Tags | % { @{ $_.Key = $_.Value } }
}


function PXS-GetAllStackAndChildResources {
    param(
        [Parameter(Mandatory = $true)]
        [String] $StackName
    )
    PXS-ValidateDirectory

    $stack = PXS-GetCFNStackWithRetry -StackName $StackName
    $flatResources = @();
    $flatResources = (Get-CFNStackResourceList -StackName $stack.StackName);
    foreach ($childStack in ($flatResources | where { $_.ResourceType -eq "AWS::CloudFormation::Stack" })) {
        $flatResources = $flatResources + (Get-CFNStackResourceList -StackName $childStack.PhysicalResourceId)
    }
    return $flatResources
}

function PXS-GetChildStackErrors {
    param(
        [Parameter(Mandatory = $true)]
        [String] $StackName
    )
    PXS-ValidateDirectory

    $parentErrors = Get-CFNStackEvents -StackName $StackName | Where {
                $_.Timestamp -gt (Get-Date).AddMinutes(-20) -and  ($_.ResourceStatus -eq "UPDATE_FAILED" -or $_.ResourceStatus -eq "CREATE_FAILED")
            }

    $splitErrorMessages = @();
    foreach ($errors in $parentErrors) {
        $splitErrorMessages = $splitErrorMessages + -split $parentErrors.ResourceStatusReason
    }

    $stackArns = @()
    foreach ($arn in $splitErrorMessages -match "^arn") {
        if(-not($stackArns -contains $arn)) {
            $stackArns = $stackArns + $arn
        }
    }

    $childErrors =@()
    foreach($arn in $stackArns) {
        $childErrors = $childErrors + (Get-CFNStackEvents -StackName $arn | Where {$_.Timestamp -gt (Get-Date).AddMinutes(-20) -and ($_.ResourceStatus -eq "UPDATE_FAILED" -or $_.ResourceStatus -eq "CREATE_FAILED") -and $_.ResourceStatusReason -ne "Resource update cancelled"})
    }
    return $childErrors
}

function PXS-SetServiceClientAndSecret {
    param (
        [Parameter(Mandatory = $true)]
        $EnvironmentType,
        [Parameter(Mandatory = $true)]
        $ClientID,
        [Parameter(Mandatory = $true)]
        $ClientSecret
    )
    PXS-ValidateDirectory

    # Update Parameter File:
    $jsonFile = "$PX_CLOUDFORMATION_DIR/parameters/environment/parameters.$($EnvironmentType.ToString().ToLower()).json"
    $secretKey = "/px/$PX_REPO_ABBR/$($EnvironmentType.ToString().ToLower())"
    $value = @{ "uiam.client.secret" = $ClientSecret } | ConvertTo-Json

    Write-Host "Updating $EnvironmentType"
    Write-Host -ForegroundColor Magenta "Updating OktaServiceClient in $jsonFile";
    Write-Host -ForegroundColor Magenta "Updating $secretKey in AWS Secrets Manager";
    PXS-CreateOrUpdateReplicatedSecret -SecretKey $secretKey -Value $value

    $jsonParams = (Get-Content -Raw $jsonFile | ConvertFrom-Json)
    ($jsonParams | where { $_.ParameterKey -eq "OktaServiceClient" })[0].ParameterValue = $ClientID
    $jsonParams | ConvertTo-Json | Out-File $jsonFile
}

function PXS-ConfigureUIAMSecretsHelper {
    param(
        [Parameter(Mandatory = $true)]
        $envs
    )
    PXS-ValidateDirectory

    Write-Host -ForegroundColor Magenta "Do you wish to update environments UIAM Credentials?"
    Write-Host -ForegroundColor Magenta "These environments are: `n  $($envs -join "`n  ")"

    $update = Read-Host -Prompt "Update: Y/N"

    if ($update -eq "Y") {

        Write-Host -ForegroundColor Green "Enter Client ID"
        $clientId = Read-Host
        Write-Host -ForegroundColor Green "Enter Client Secret"
        $clientSecret = Read-Host -AsSecureString
        $clientSecret = ConvertFrom-SecureString -SecureString $clientSecret -AsPlainText

        Write-Host -ForegroundColor Green "Updating Client ID to: $clientId and Secret to $($clientSecret.Substring(0,5)) in Secrets Manager... (Y/N)"
        $confirm = Read-Host
        if ($confirm -eq "Y") {
            foreach ($env in $envs) {
                PXS-SetServiceClientAndSecret -EnvironmentType $env -ClientID $clientId -ClientSecret $clientSecret
            }
        }
    }
}

function PXS-CreateOrUpdateReplicatedSecret {
    param(
        [string] $SecretKey,
        [string] $Value
    )

    PXS-ValidateDirectory

    $kmsKeyId = "alias/aws/secretsmanager"

    Write-Host "Get key $SecretKey"
    $secretExists = $false
    try {
        $response = (Get-SECSecret -SecretId $SecretKey)
        $secretExists = $true
    } catch {
        Write-Host "Secret $SecretKey not found" -ForegroundColor Yellow
    }
    if (!$secretExists) {
        Write-Host "Creating $SecretKey"
        $response = New-SECSecret `
            -AddReplicaRegion @( @{ KmsKeyId=$kmsKeyId; Region="us-west-2" } ) `
            -Description "Secrets used by $PX_REPO_ABBR project for the $envType environment" `
            -Name $SecretKey `
            -SecretString $Value `
            -Tag (GetStackTags)
    } else {
        Write-Host "Updating $SecretKey"
        $response = Update-SECSecret `
            -Description "Secrets used by $PX_REPO_ABBR project for the $envType environment" `
            -SecretId $SecretKey `
            -SecretString $Value
        $response = Add-SECSecretToRegion `
            -SecretId $SecretKey `
            -AddReplicaRegion @( @{KmsKeyId=$kmsKeyId; Region="us-west-2"} ) `
            -ForceOverwriteReplicaSecret $true
    }
}

function PXS-ConvertParameterStoreToSecretsManager {
    param (
        [string] $ParameterStoreKey,
        [string] $SecretKey,
        [string] $SecretsPropertyName
    )
    PXS-ValidateDirectory

    $response = Get-SSMParameterValue -Name $ParameterStoreKey -WithDecryption $true
    if ($response.Parameters.Count -eq 0) {
        Write-Host "No SSM Parameter Store key found for $ParameterStoreKey"
        return
    }

    $value = @{ $SecretsPropertyName = $response.Parameters[0].Value } | ConvertTo-Json

    PXS-CreateOrUpdateReplicatedSecret -SecretKey $SecretKey -Value $value
}

function PXS-ConvertParameterStoreToSecretsManagerForAllEnvironments {
    PXS-ValidateDirectory

    foreach ($EnvironmentType in [EnvironmentType].GetEnumValues()) {
        $envType = $EnvironmentType.ToString().ToLower()
        $ssmKey = "/px/$PX_REPO_ABBR/$envType/uiam.client.secret"
        $secretKey = "/px/$PX_REPO_ABBR/$envType"
        PXS-ConvertParameterStoreToSecretsManager `
            -ParameterStoreKey $ssmKey `
            -SecretKey $secretKey `
            -SecretsPropertyName "uiam.client.secret"
    }
}

function PXS-SetLaunchDarklySecret {
    param (
        [Parameter(Mandatory = $true)]
        $AccountType
    )
    PXS-ValidateDirectory

    Write-Host -ForegroundColor Magenta "Do you wish to update LaunchDarkly Secret for $AccountType?  This will impact ALL services."
    $update = Read-Host -Prompt "Update: Y/N"

    if ($update -eq "Y") {
        Write-Host -ForegroundColor Green "Enter SDK Secret"
        $sdkSecret = Read-Host -AsSecureString
        $sdkSecret = ConvertFrom-SecureString -SecureString $sdkSecret -AsPlainText

        Write-Host -ForegroundColor Green "Updating LaunchDarkly secret for: $AccountType to $($sdkSecret.Substring(0,8))... (Y/N)"
        $confirm = Read-Host
        if ($confirm -eq "Y") {
            $ssmName = "/px/$($AccountType.ToString().ToLower())/launchdarkly.client.secret"
            Write-SSMParameter -Type SecureString -Name $ssmName -Value $sdkSecret -Overwrite $true
        }
    }
}

function PXS-ConfigureNonProdAccountUIAMSecrets {
    PXS-ValidateDirectory

    $uiamDevEnvs = @(
        [EnvironmentType]::Development,
        [EnvironmentType]::DevmainFeature
    )

    $uiamIntEnvs = @(
        [EnvironmentType]::DevmainMirror,
        [EnvironmentType]::CandidateMirror,
        [EnvironmentType]::Prodsupport,
        [EnvironmentType]::Prodmirror
    )

    PXS-ValidateAccount -AccountType NonProd
    PXS-ConfigureUIAMSecretsHelper -envs $uiamDevEnvs
    PXS-ConfigureUIAMSecretsHelper -envs $uiamIntEnvs
}

function PXS-ConfigureProdAccountUIAMSecrets {
    PXS-ValidateDirectory

    PXS-ValidateAccount -AccountType Prod
    PXS-ConfigureUIAMSecretsHelper -envs @([EnvironmentType]::ClientTraining)
    PXS-ConfigureUIAMSecretsHelper -envs @([EnvironmentType]::Preview)
    PXS-ConfigureUIAMSecretsHelper -envs @([EnvironmentType]::Sandbox)
    PXS-ConfigureUIAMSecretsHelper -envs @([EnvironmentType]::Salesdemo)
    PXS-ConfigureUIAMSecretsHelper -envs @([EnvironmentType]::Production)
}

function PXS-GetParameters {
    PXS-ValidateDirectory

    $prefix = "/px/$PX_REPO_ABBR/"
    $params = (Get-SSMParameterList | `
                Where-Object { $_.Name.StartsWith($prefix) } | `
                ForEach-Object { Get-SSMParameter -Name $_.Name -WithDecryption $true })

    return $params
}

# Takes as input a path to a parameters file, generated as follows:
#   PXS-GetParameters | ConvertTo-Json > nonprod_parameters_20220720.json
function PXS-SetParameters {
    param(
        [string] $Filename,
        [switch] $DeleteMissing,
        [switch] $WhatIf
    )
    PXS-ValidateDirectory

    $fileContents = Get-Content -Raw $Filename
    $newParams = ConvertFrom-Json $fileContents

    $existingParams = @{}
    Write-Host "Reading existing parameters..."
    PXS-GetParameters -SilenceTagWarning | ForEach-Object { $existingParams[$_.Name] = $_ }

    $added = 0
    $updated = 0
    $skipped = 0
    $deleted = 0

    $tags = GetStackTags

    foreach ($param in $newParams) {
        if ($existingParams.Keys -notcontains $param.Name) {
            Write-Host "Adding $($param.Name)"
            $added++
        }
        elseif (ParamHasChanged $existingParams[$param.Name] $param) {
            Write-Host "Updating $($param.Name)"
            $updated++
        }
        else {
            $skipped++
        }

        if ($WhatIf) {
            Write-Host "  (not writing in WhatIf mode)"
        }
        else {
            Write-Host "Resource "$param.Name
            Write-SSMParameter -Name $param.Name `
                -DataType $param.DataType `
                -Value $param.Value `
                -Type $param.Type.Value `
                -Tier $param.Tier `
                -Overwrite $true

            Add-SSMResourceTag `
                -ResourceId $param.Name `
                -ResourceType "Parameter" `
                -Tag $tags `
                -Force
        }
    }

    if ($DeleteMissing) {
        $newParamNames = ($newParams | ForEach-Object { $_.Name })
        foreach ($paramName in $existingParams.Keys) {
            if ($newParamNames -notcontains $paramName) {
                Write-Host "Deleting $paramName"
                $deleted++

                if ($WhatIf) {
                    Write-Host "  (not deleting in WhatIf mode)"
                }
                else {
                    Remove-SSMParameter -Name $paramName -Force
                }
            }
        }
    }

    Write-Host ""
    $tense = $WhatIf ? "would be" : "were"
    if ($added   -gt 0) { Write-Host   "$added parameters $tense added" }
    if ($updated -gt 0) { Write-Host "$updated parameters $tense updated" }
    if ($skipped -gt 0) { Write-Host "$skipped parameters $tense already up-to-date" }
    if ($deleted -gt 0) { Write-Host "$deleted parameters $tense deleted" }
}

function ParamHasChanged() {
    param(
        [Object] $A, # AWS.SimpleSystemsManagement.Model.Parameter
        [Object] $B  # AWS.SimpleSystemsManagement.Model.Parameter
    )
    return ($A.Value -ne $B.Value) -or ($A.Type.Value -ne $B.Type.Value) -or ($A.Tier -ne $B.Tier)
}

function PXS-GetCurrentRegion() {
    PXS-ValidateDirectory

    $default = $(Get-AWSRegion | Where-Object IsShellDefault -EQ $True).Region
    if ($null -eq $default) {
        Write-Host "No region set, defaulting to us-east-1"
        $default = "us-east-1"
    }
    return $default
}

function PXS-MarkKmsKeyForDeletion() {
    param(
        [string] $KeyId # GUID or ARN
    )
    PXS-ValidateDirectory

    $deleteTag = New-Object Amazon.KeyManagementService.Model.Tag
    $deleteTag.TagKey = "athenahealth:cleanup"
    $deleteTag.TagValue = "delete"

    $response = Add-KMSResourceTag `
        -KeyId $KeyId `
        -Tag $deleteTag
}
