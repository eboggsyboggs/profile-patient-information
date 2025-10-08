. "$PSScriptRoot/Constants.ps1"

$PX_CONFIGFILE_PATH = "$PX_SOLUTION_DIR/EnvironmentConfig.json"

enum EnvironmentType {
    Unknown
    Development
    Prodsupport
    Prodmirror
    PerformanceTest
    CandidateMirror
    DevmainMirror
    DevmainFeature
    ClientTraining
    Preview
    Sandbox
    Salesdemo
    Production
}

enum AccountType {
    Unknown
    NonProd
    Prod
}

class EnvironmentConfig {
    [EnvironmentType] $EnvironmentType
    [AccountType] $AccountType
    [String] $EnvironmentKey
    [String] $EnvironmentStackName
    [String] $GlobalStackSuffix
    [String] $GlobalStackName
}

function PXS-GetAccountTypeForEnvironmentType {
    param(
        [Parameter(Mandatory = $true)]
        [EnvironmentType] $EnvironmentType
    )
    PXS-ValidateDirectory

    if ($EnvironmentType -in @(
            [EnvironmentType]::Development,
            [EnvironmentType]::Prodsupport,
            [EnvironmentType]::Prodmirror,
            [EnvironmentType]::PerformanceTest,
            [EnvironmentType]::CandidateMirror,
            [EnvironmentType]::DevmainMirror,
            [EnvironmentType]::DevmainFeature
        )) {
        return [AccountType]::NonProd;
    }

    if ($EnvironmentType -in @(
            [EnvironmentType]::ClientTraining,
            [EnvironmentType]::Preview,
            [EnvironmentType]::Sandbox,
            [EnvironmentType]::Salesdemo,
            [EnvironmentType]::Production
        )) {
        return [AccountType]::Prod;
    }

    throw "$EnvironmentType not mapped to AccountType!"
}

function PXS-EnvironmentTypeToPrefix {
    param(
        [Parameter(Mandatory = $true)]
        [EnvironmentType] $EnvironmentType
    )
    PXS-ValidateDirectory

    # Keeping these to 6 so we can form keys of the format
    # prefixYYMMDDHHMMSS and be at 16 characters.
    $prefixhash = @{
        [EnvironmentType]::Unknown              = "UNKNOWN";
        [EnvironmentType]::Development          = "DEVELOPMENT";
        [EnvironmentType]::Prodsupport          = "prdsup";
        [EnvironmentType]::Prodmirror           = "prdmir";
        [EnvironmentType]::PerformanceTest      = "prftst";
        [EnvironmentType]::CandidateMirror      = "cndmir";
        [EnvironmentType]::DevmainMirror        = "devmir";
        [EnvironmentType]::DevmainFeature       = "devftr";
        [EnvironmentType]::ClientTraining       = "clttrn";
        [EnvironmentType]::Preview              = "prview";
        [EnvironmentType]::Sandbox              = "sndbox";
        [EnvironmentType]::Salesdemo            = "sldemo";
        [EnvironmentType]::Production           = "prod";
    }
    return $prefixhash[$EnvironmentType];
}

function PXS-EnvironmentTypeToAppSuffix {
    param(
        [Parameter(Mandatory = $true)]
        [EnvironmentType] $EnvironmentType
    )
    PXS-ValidateDirectory

    #These will appear in the application dns entry.
    # e.g.
    #   appname.px.athena.io (prod)
    #   appname-salesdemo.px.athena.io (saledemo)
    #   appname-prodmirror.px.nonprod.athena.io (prodmirror)
    $suffixHash = @{
        [EnvironmentType]::Prodsupport          = "-prodsupport";
        [EnvironmentType]::Prodmirror           = "-prodmirror";
        [EnvironmentType]::CandidateMirror      = "-candidate-mirror";
        [EnvironmentType]::DevmainMirror        = "-devmain-mirror";
        [EnvironmentType]::DevmainFeature       = "-devmain-feature";
        [EnvironmentType]::ClientTraining       = "-clienttrain";
        [EnvironmentType]::Preview              = "-preview";
        [EnvironmentType]::Sandbox              = "-sandbox";
        [EnvironmentType]::Salesdemo            = "-salesdemo";
        [EnvironmentType]::Production           = "";
    }

    if ($suffixHash.ContainsKey($EnvironmentType)) {
        return $suffixHash[$EnvironmentType];
    }

    throw "AppSuffix not defined for environment type: $EnvironmentType"
}

function PXS-GetAutoBranch {
    PXS-ValidateDirectory
    if ((PXS-IsOnJenkins)) {
        # PX Jenkins uses a different plugin for PR builds
        if ($env:pullRequestId) {
            return ("PR-{0}" -f $env:pullRequestId);
        }

        # This is a jenkins build - use the branch name.
        # for PRs the branch name is PR-####
        # for development work branches - the name is {something/}JIRA-###-Jira-Ticket-Name
        return $env:GIT_BRANCH
    }
    else {
        # This is a local machine somewhere - grab branchname from git.
        return git rev-parse --symbolic-full-name --abbrev-ref HEAD
    }
}

function PX-SetEnvironmentConfig {
    param(
        [Parameter(Mandatory = $false)]
        [String] $EnvironmentKey,

        [Parameter(Mandatory = $false)]
        [EnvironmentType] $EnvironmentType,

        [Parameter(Mandatory = $false)]
        [String] $GlobalStackSuffix,

        [Parameter(Mandatory = $false)]
        [switch] $SuppressWarning,

        [Parameter(Mandatory = $false)]
        [switch] $ToEnvironmentVariable,

        [Parameter(Mandatory = $false)]
        [switch] $AutoSelectBranch,

        [Parameter(Mandatory = $false)]
        [string] $EnvironmentKeyOverride
    )
    PXS-ValidateDirectory

    $config = [EnvironmentConfig]::new()

    # Parameter Validation - must specific Key or Type
    if (!(
            ($AutoSelectBranch) `
                -or `
                # Legal Dev Configuration: Set EnvironmentKey and Empty or Development for EnvironmentType
            ($EnvironmentKey -and (!$EnvironmentType -or ($EnvironmentType -eq [EnvironmentType]::Development))) `
                -or `
                # Legal Enviroment if SuppressWarning & EnvironmenType is not dev
            ($SuppressWarning -and $EnvironmentType -and $EnvironmentType -ne [EnvironmentType]::Development)
        )) {
        throw "Must specify either EnvironmentKey (Development Environment) or EnvironmentType AND SuppressWarning.";
    }

    if ($EnvironmentKeyOverride -and ($AutoSelectBranch -or $EnvironmentType -eq [EnvironmentType]::Development)) {
        throw "EnvironmentKeyOverride can only be used with non-Development environments"
    }

    if ($AutoSelectBranch) {
        $branchName = PXS-GetAutoBranch

        if (!$branchName) {
            throw "Failed to determine Environment Key from system environment!"
        }
        $EnvironmentKey = ((($branchName -split "/")[-1] -split "[-_]")[0..1] -join "").toLower()

        if ( $EnvironmentKey.StartsWith("pr")) {
            $EnvironmentKey += "b" + $env:BUILD_NUMBER
        }
    }

    # If EnvironmentKey was set - this is a development environment
    if ($EnvironmentKey) {
        $config.EnvironmentKey = $EnvironmentKey
        $config.EnvironmentType = [EnvironmentType]::Development
        PXS-ValidateDevelopmentEnvironmentKey $EnvironmentKey
    }

    # If the environment isn't Development - configure environment key as prefix
    if ($EnvironmentType -and ($EnvironmentType -ne [EnvironmentType]::Development)) {
        $config.EnvironmentType = $EnvironmentType;
        $prefix = (PXS-EnvironmentTypeToPrefix $EnvironmentType)
        $key = $prefix + (Get-Date).ToUniversalTime().ToString("yyMMddHHmm")
        if ($EnvironmentKeyOverride) {
            if (!$EnvironmentKeyOverride.StartsWith($prefix)) {
                throw "EnvironmentKeyOverride ($EnvironmentKeyOverride) must start with the prefix '$prefix'"
            }
            $key = $EnvironmentKeyOverride
        }
        $config.EnvironmentKey = $key
    }

    #Set AccountType and call validation.
    $config.AccountType = (PXS-GetAccountTypeForEnvironmentType $config.EnvironmentType)
    PXS-ValidateAccount $config.AccountType


    if ($GlobalStackSuffix) {
        $config.GlobalStackSuffix = "-" + $GlobalStackSuffix.TrimStart("-");
    }

    #Set Stack Names
    $config.GlobalStackName = $PX_GLOBALSTACKNAME_BASE + $config.GlobalStackSuffix
    $config.EnvironmentStackName = $PX_ENVIRONMENTSTACK_BASE + $config.EnvironmentKey

    Write-Host -ForegroundColor Green "Configured Environment $( $config | format-list | out-string )"

    if ($ToEnvironmentVariable) {
        $Env:PX_CONFIG = ($config | ConvertTo-Json -EnumsAsStrings).ToString()
    }
    else {
        $Env:PX_CONFIG = $null
        $config | ConvertTo-Json -EnumsAsStrings | Out-File $PX_CONFIGFILE_PATH;
    }
}

function PX-GetEnvironmentConfig {
    param(
        [Parameter(Mandatory = $false)]
        [switch] $SuppressCleaningWarning
    )
    PXS-ValidateDirectory

    # Test to make sure PX-Clean isn't calling by accident.
    if (!$SuppressCleaningWarning) {
        $callstack = Get-PSCallStack
        foreach ($frame in $callstack) {
            if ($frame.FunctionName -in @("PX-Clean", "PXS-CleanGlobal")) {
                throw "Error: Attempt to get implicit config from PX-CleanContext!"
            }
        }
    }

    $jsonString = $Env:PX_CONFIG;
    if (!$jsonString) {
        if (Test-Path $PX_CONFIGFILE_PATH) {
            $jsonString = Get-Content $PX_CONFIGFILE_PATH;
        }
        else {
            throw "Environment is not configured! Did you forget to call PX-SetEnvironmentConfig?"
        }
    }

    $content = [EnvironmentConfig]($jsonString | ConvertFrom-Json)
    return $content
}

function PXS-ValidateDevelopmentEnvironmentKey {
    param (
        [Parameter(Mandatory = $true)]
        [String] $EnvironmentKey
    )
    PXS-ValidateDirectory

    foreach ($type in [EnvironmentType].GetEnumValues()) {
        if ( $EnvironmentKey.StartsWith((PXS-EnvironmentTypeToPrefix $type))) {
            throw "$EnvironmentKey starts with restricted prefix!"
        }
    }
}

function PXS-ValidateAccount {
    param (
        [Parameter(Mandatory = $true)]
        [AccountType] $AccountType
    )
    PXS-ValidateDirectory

    $expectedAccountID = $PX_AWS_ACCOUNTS[$AccountType.ToString().ToLower()].Id
    $expectedAlias = $PX_AWS_ACCOUNTS[$AccountType.ToString().ToLower()].Alias

    $actualAccountID = (Get-STSCallerIdentity).Account
    $actualAlias = Get-IAMAccountAlias

    $accountIdMatch = $actualAccountID -eq $expectedAccountID
    $aliasMatch = $actualAlias -eq $expectedAlias

    if (!($accountIdMatch -and $aliasMatch)) {
        throw (
            "You are attempting to use an environment config for $AccountType account, but not the $AccountType account.`n" +
            "Alias: $actualAlias - Expected Alias: $expectedAlias `n" +
            "Account: $actualAccountID - Expected Account: $expectedAccountID"
        );
    }
}

function PXS-GetEnvironmentKey {
    PXS-ValidateDirectory

    return (PX-GetEnvironmentConfig).EnvironmentKey;
}

function PXS-GetStackName {
    PXS-ValidateDirectory

    return (PX-GetEnvironmentConfig).EnvironmentStackName;
}


<#
.DESCRIPTION
    Create a JSON file containing AWS parameters for your intelliJ's EnvFile plugin to load.
     First run your aws_sso command to get your token.
     Then run this function to create JSON file of your needed variables.
     Make sure you have (1) added EnvFile plugin and (2) EditConfig -> yourBuild/Test gradle -> EnvFile tab, point to generated file.

    Creates a JSON file for Spring Boot properties.  These can be used to override the property values in other files.

.PARAMETER featureFlagValues
    key-value pairs for launch darkly feature flag defaults.  if omitted, default values from code are used.
#>
function PX-CreateLocalVariablesFile {
    param(
        [Parameter(Mandatory = $false)]
        [PSCustomObject] $featureFlagValues = @{}
    )
    PXS-ValidateDirectory

    $jsonParams = Get-Content -Raw "$PX_CLOUDFORMATION_DIR/parameters/environment/parameters.development.json" | ConvertFrom-Json
    $hashParams = $jsonParams | % { @{ $_.ParameterKey = $_.ParameterValue } }

    # create env file for IDEA
    @{
        AWS_REGION                          = (aws --profile saml configure get region);
        AWS_SECRET_ACCESS_KEY               = (aws --profile saml configure get aws_secret_access_key).replace("`n", "").replace("`r", "");
        AWS_SECRET_KEY_ID                   = (aws --profile saml configure get aws_access_key_id).replace("`n", "").replace("`r", "");
        AWS_SESSION_TOKEN                   = (aws --profile saml configure get aws_session_token).replace("`n", "").replace("`r", "");
        SPRING_PROFILES_ACTIVE              = "dev";
        "spring.application.name"           = "$PX_REPO_ABBR-$( PXS-GetEnvironmentKey )";
        "spring.config.additional-location" = "classpath:/custom-config/";
        "APPLICATIONINSIGHTS_CONNECTION_STRING" = $hashParams.ApplicationInsightsConnectionString;
        "APPLICATIONINSIGHTS_ROLE_NAME"     = (PXS-GetStackName);
    } | ConvertTo-Json | Out-File "$PX_SOLUTION_DIR/local_variables.js"
}

