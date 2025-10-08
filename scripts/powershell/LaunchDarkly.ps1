

class LDGetFeatureFlagRolloutVariationModel {
    [Int32] $variation;
    [Int32] $weight;
}

class LDGetFeatureFlagRolloutModel {
    [LDGetFeatureFlagRolloutVariationModel[]] $variations;
}

class LDGetFeatureFlagFallthroughModel {
    [LDGetFeatureFlagRolloutModel] $rollout;
}

class LDGetFeatureFlagVariationModel {
    [String] $id;
    [String] $value;
}

class LDGetFeatureFlagEnvironmentModel {
    [Int64] $version;
    [LDGetFeatureFlagFallthroughModel] $fallthrough;
}

class LDGetFeatureFlagModel {
    [String] $name;
    [LDGetFeatureFlagVariationModel[]] $variations;
    [System.Collections.Generic.Dictionary[string, LDGetFeatureFlagEnvironmentModel]] $environments;
}

function  CheckLDTokenEnvVariableNotNull {
    PXS-ValidateDirectory

    if (!$env:PX_LAUNCHDARKLY_TOKEN) {
        throw '$env:PX_LAUNCHDARKLY_TOKEN is null.'
    }
}

function GetAuthorizationHeader {
    PXS-ValidateDirectory

    CheckLDTokenEnvVariableNotNull
    return @{
        Authorization  = $env:PX_LAUNCHDARKLY_TOKEN;
        Accept         = "application/json";
        "Content-Type" = "application/json";
    }
}

function GetAuthorizationHeaderSemanticPatch {
    PXS-ValidateDirectory

    CheckLDTokenEnvVariableNotNull
    return @{
        Authorization  = $env:PX_LAUNCHDARKLY_TOKEN;
        Accept         = "application/json";
        "Content-Type" = "application/json; domain-model=launchdarkly.semanticpatch";
    }
}

function PXS-LDGetFeatureFlag {
    [OutputType([LDGetFeatureFlagModel])]
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProjKey,
        [Parameter(Mandatory = $true)]
        [string] $FlagKey,
        [Parameter(Mandatory = $true)]
        [string] $EnvName
    )
    PXS-ValidateDirectory
    $getFlagResponse = Invoke-WebRequest `
        -Headers (GetAuthorizationHeader) `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey/$($FlagKey)?env=$EnvName"

    $obj = $getFlagResponse.Content | ConvertFrom-Json;

    $flag = [LDGetFeatureFlagModel]::new();
    $flag.name = $obj.name;
    $flag.variations = $obj.variations | foreach {
        $vmodel = [LDGetFeatureFlagVariationModel]::new();
        $vmodel.id = $_._id;
        $vmodel.value = $_.value;

        return $vmodel;
    }

    $flag.environments = [System.Collections.Generic.Dictionary[string, LDGetFeatureFlagEnvironmentModel]]::new();
    $env = [LDGetFeatureFlagEnvironmentModel]::new();
    $env.version = $obj.environments.$EnvName.version;
    $env.fallthrough = [LDGetFeatureFlagFallthroughModel]::new();
    $env.fallthrough.rollout = [LDGetFeatureFlagRolloutModel]::new();
    $env.fallthrough.rollout.variations = $obj.environments.$EnvName.fallthrough.rollout.variations | foreach {
        $vmodel = [LDGetFeatureFlagRolloutVariationModel]::new()
        $vmodel.variation = $_.variation;
        $vmodel.weight = $_.weight;
        return $vmodel;
    }

    $flag.environments[$EnvName] = $env;

    return $flag;
}

function PXS-LDCreateFlagIfNotExist {
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProjKey,
        [Parameter(Mandatory = $true)]
        [string] $FlagKey,
        [Parameter(Mandatory = $true)]
        [string] $EnvName
    )
    PXS-ValidateDirectory

    # Check if flag exists:
    $getFlagResponse = Invoke-WebRequest `
        -Headers (GetAuthorizationHeader) `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey/$($FlagKey)?env=$EnvName" `
        -SkipHttpErrorCheck

    if ($getFlagResponse.StatusCode -eq "200") {
        Write-Host -ForegroundColor Green "Flag Exists: $FlagKey";
        return;
    }

    # Create the flag if it doesn't exist
    Write-Host -ForegroundColor Magenta "Creating Flag: $FlagKey";
    $postBody = @{
        key              = $FlagKey;
        name             = $FlagKey;
        variations       = @(
            @{ value = $FlagKey; }
            @{ value = "error-state"; }
        );
        defaults         = @{
            onVariation  = 0;
            offVariation = 0;
        };
        includeInSnippet = $false;
        temporary        = $false;
    };
    Write-Host "calling https://app.launchdarkly.com/api/v2/flags/$ProjKey"

    $createFlagResponse = Invoke-WebRequest `
        -Headers (GetAuthorizationHeader) `
        -Method Post `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey" `
        -Body ( $postBody | ConvertTo-Json -Depth 10)

    PXS-LDUpdateRolloutTargets -ProjKey $ProjKey -FlagKey $FlagKey -Weights @{ $FlagKey = 100000 } -EnvName $EnvName
}

function PXS-LDAddVariationToFlag {
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProjKey,

        [Parameter(Mandatory = $true)]
        [string] $FlagKey,

        [Parameter(Mandatory = $true)]
        [string] $Variation,

        [Parameter(Mandatory = $true)]
        [string] $EnvName
    )
    PXS-ValidateDirectory

    $flagModel = PXS-LDGetFeatureFlag -ProjKey $ProjKey -FlagKey $FlagKey -EnvName $EnvName

    if ($flagModel.variations.value -contains $Variation) {
        Write-Host -ForegroundColor Green "Variation Exists for $ProjKey/$EnvName! Variations: $($flagModel.variations.value)"
        return;
    }

    $patchBody = @(
        @{
            op    = "add";
            path  = "/variations/1";
            value = @{ value = $Variation }
        }
    )

    Write-Host "publishing variation: $ProjKey/$FlagKey/$Variation"
    $updateFlagResponse = Invoke-WebRequest `
        -Headers (GetAuthorizationHeader) `
        -Method Patch `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey/$FlagKey" `
        -Body ( , $patchBody | ConvertTo-Json -Depth 10)
}

function PXS-LDUpdateRolloutTargets {
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProjKey,

        [Parameter(Mandatory = $true)]
        [string] $FlagKey,

        [Parameter(Mandatory = $true)]
        [Hashtable] $Weights,

        [Parameter(Mandatory = $true)]
        [String] $EnvName
    )
    PXS-ValidateDirectory

    Write-Host -ForegroundColor Green "Setting new weights for $FlagKey"
    Write-Host -ForegroundColor Green ($Weights | Out-String)

    $flagModel = PXS-LDGetFeatureFlag -ProjKey $ProjKey -FlagKey $FlagKey -EnvName $EnvName

    $rolloutWeights = @{};

    # Check to see if all keys exist.
    foreach ($key in $Weights.Keys) {
        $variation = $flagModel.variations | where { $_.value -eq $key }
        if ($variation) {
            $rolloutWeights[$variation.id] = $Weights[$key];
        }
        else {
            throw "Cannot target: $key - it is not in variations: $($flagModel.variations.value)"
        }
    }

    $patchBody = @{
        environmentKey = $EnvName;
        instructions   = @(
            @{
                kind = "turnFlagOn"
            },
            @{
                kind           = "updateFallthroughVariationOrRollout";
                rolloutWeights = $rolloutWeights
            })
    }
    Invoke-WebRequest `
        -Headers ( GetAuthorizationHeaderSemanticPatch  ) `
        -Method Patch `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey/$FlagKey" `
        -Body ($patchBody | ConvertTo-Json -Depth 10)
}

function PXS-LDRemoveVariationFromFlag {
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProjKey,

        [Parameter(Mandatory = $true)]
        [string] $FlagKey,

        [Parameter(Mandatory = $true)]
        [string] $Variation,

        [Parameter(Mandatory = $true)]
        [string] $EnvName
    )
    PXS-ValidateDirectory

    $getFlagResponse = Invoke-WebRequest `
        -Headers (GetAuthorizationHeader) `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey/$($FlagKey)?env=$EnvName"

    $currentVariations = ($getFlagResponse | ConvertFrom-Json).variations.value

    $index = $currentVariations.IndexOf($Variation)

    if ($index -lt 0) {
        throw "Variation ($Variation) not found!  Variations: $currentVariations"
    }
    if (($index -lt 1 ) -or ($index -eq $currentVariations.Length - 1)) {
        throw "Cannont remove ($Variation) - it is required!"
    }

    $patchBody = @(
        @{
            op   = "remove";
            path = "/variations/$index";
        }
    )

    Write-Host -ForegroundColor Yellow "Remove variation https://app.launchdarkly.com/api/v2/flags/$ProjKey/$FlagKey"

    $updateFlagResponse = Invoke-WebRequest `
        -Headers (GetAuthorizationHeader) `
        -Method Patch `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey/$FlagKey" `
        -Body ( , $patchBody | ConvertTo-Json -Depth 10)
}

function PXS-LDRemoveFeatureFlag {
    param(
        [Parameter(Mandatory = $true)]
        [string] $ProjKey,

        [Parameter(Mandatory = $true)]
        [string] $FlagKey
    )
    PXS-ValidateDirectory

    # Check if flag exists:
    $getFlagResponse = Invoke-WebRequest `
        -Headers (GetAuthorizationHeader) `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey/$FlagKey" `
        -SkipHttpErrorCheck

    if ($getFlagResponse.StatusCode -eq "404") {
        Write-Host -ForegroundColor Green "Flag Does Not Exist: $FlagKey";
        return;
    }

    $createFlagResponse = Invoke-WebRequest `
        -Headers (GetAuthorizationHeader) `
        -Method Delete `
        -Uri "https://app.launchdarkly.com/api/v2/flags/$ProjKey/$FlagKey"
}
