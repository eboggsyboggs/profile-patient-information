#########################
# BEGIN Deployment Configuration Helpers
#########################

$global:deleteAfterTimestampFormat = "MM/dd/yyyy HH:mm:ss"

function PXS-GetGlobalPrefixForApp {
    param(
        [Parameter(Mandatory = $true)]
        $appname,

        [Parameter(Mandatory = $false)]
        [EnvironmentConfig] $EnvironmentConfig
    )
    PXS-ValidateDirectory

    if (!$EnvironmentConfig) {
        $EnvironmentConfig = PX-GetEnvironmentConfig
    }

    # if this is a known environment
    if ($EnvironmentConfig.EnvironmentType -ne [EnvironmentType]::Development) {
        $environmnetAppSuffix = PXS-EnvironmentTypeToAppSuffix $EnvironmentConfig.EnvironmentType
        $globalPrefix = $appname + $environmnetAppSuffix + $EnvironmentConfig.GlobalStackSuffix;

        return $globalPrefix;
    }
    return $null;
}

function PXS-GetEnvironmentPrefixForApp {
    param(
        [Parameter(Mandatory = $true)]
        $appname,

        [Parameter(Mandatory = $false)]
        [EnvironmentConfig] $EnvironmentConfig
    )
    PXS-ValidateDirectory

    if (!$EnvironmentConfig) {
        $EnvironmentConfig = PX-GetEnvironmentConfig
    }

    return "$appname-$($EnvironmentConfig.EnvironmentKey)";
}
#########################
# END Deployment Configuration Helpers
#########################


#########################
# BEGIN INFRA MANAGEMENT
#########################

<#
.DESCRIPTION
    Deploy the environment.

.PARAMETER CustomDeploymentParameters
    Optional.  When supplied, provides additional CloudFormation deployment parameters.  Overrides any existing parameters.

    This parameter should be a Hashtable in the form of:
    @{
        "Parameter1Name" = "Parameter1Value",
        "Parameter2Name" = "Parameter2Value"
    }
    This parameter will be transformed to the standard format on your behalf, e.g.
    @(
        @{
            ParameterKey = "Parameter1Name";
            ParameterValue = "Parameter1Value";
        },
        @{
            ParameterKey = "Parameter2Name";
            ParameterValue = "Parameter2Value";
        },
    )
#>
function PX-DeployEnvironment {
    param (
        [Parameter(Mandatory = $false)]
        [Hashtable] $CustomDeploymentParameters
    )
    PXS-ValidateDirectory

    $desiredAWSRegion = PXS-GetCurrentRegion

    $config = PX-GetEnvironmentConfig

    $globalStack = PXS-GetCFNStackWithRetry -StackName $config.GlobalStackName
    $globalStackOutputs = GetStackOutputs -stack $globalStack

    Write-Host -ForegroundColor Green "Global Stack Ouptuts:"
    $globalStackOutputs | Format-Table | Out-String | Write-Host -ForegroundColor Green

    $stackName = PXS-GetStackName
    $templateBody = Get-Content -Raw "$PX_CLOUDFORMATION_DIR/environment/aws.json"
    $jsonParameters = @(Get-Content ("$PX_CLOUDFORMATION_DIR/parameters/environment/parameters.$($config.EnvironmentType.ToString().ToLower() ).json") | ConvertFrom-Json)
    $jsonParameters += @(Get-Content ("$PX_CLOUDFORMATION_DIR/parameters/account/parameters.$($config.AccountType.ToString().ToLower() ).json") | ConvertFrom-Json)

    $accountId = (Get-STSCallerIdentity).Account
    $currentRegion =  PXS-GetCurrentRegion

    Write-Host "Deploying to $accountId in $currentRegion"
    Write-Host "ACM " $PX_ACCOUNT_PARAMETERS_MAP[$accountId][$currentRegion].ACMArn
 
    $tags = GetStackTags;
    $tags += @(
        @{
            Key   = "athenahealth:environment";
            Value = $config.EnvironmentType.ToString().ToLower();
        },
        @{
            Key   = "Bitbucket-Url";
            Value = $ENV:GIT_URL ?? (git config --get remote.origin.url);
        },
        @{
            Key   = "Git-Branch";
            Value = PXS-GetAutoBranch
        },
        @{
            Key   = "Git-Commit";
            Value = $ENV:GIT_COMMIT ?? (git rev-parse HEAD);
        },
        @{
            Key   = "athenahealth:globalstackname";
            Value = $config.GlobalStackName;
        },
        @{
            Key   = "athenahealth:globalstackid";
            Value = $globalStack.StackId;
        },
        @{
            Key   = "athenahealth:stackname";
            Value = $config.EnvironmentStackName;
        }
    )

    if ((PX-GetEnvironmentConfig).EnvironmentType -eq [EnvironmentType]::Development) {
        # Add delete after tag for temporal environments.
        $expiration = ((Get-Date).ToUniversalTime().AddDays(1))

        # If this is a PR - only keep the stack for an hour.
        if ((PX-GetEnvironmentConfig).EnvironmentKey.StartsWith("pr")) {
            $expiration = ((Get-Date).ToUniversalTime().AddHours(1))
        }

        $deleteAfter = @{
            Key   = "DeleteAfter";
            Value = $expiration.ToString($deleteAfterTimestampFormat);
        }

        $tags = $tags + $deleteAfter
    }

    $splatParams = @{
        StackName    = $stackName;
        TemplateBody = $templateBody;
        Parameters   = $jsonParameters;
        Tags         = $tags;
        Capability   = "CAPABILITY_IAM";
    }

    try {
        $stack = PXS-GetStack
    }
    catch {
        Write-Host -ForegroundColor Green "$stackName does not exist, creating base resources."
        New-CFNStack @splatParams

        Write-Host -ForegroundColor Green "Waiting for $StackName to complete."
        PXS-WaitForUpdateWithRetry -TargetStatus CREATE_COMPLETE -ErrorStatus ROLLBACK_COMPLETE -Timeout 1800
    }

    # Grab stack params
    $stack = PXS-GetStack

    $stackOutputs = GetStackOutputs -stack $stack
    $bucketName = $stackOutputs.DeploymentBucketName

    # Load the S3 files for CF templates
    Write-S3Object `
        -BucketName $bucketName `
        -Folder "$PX_CLOUDFORMATION_DIR/environment" `
        -KeyPrefix / `
        -ServerSideEncryption AES256

    Write-S3Object `
        -BucketName $bucketName `
        -Folder "$PX_CLOUDFORMATION_DIR/shared" `
        -KeyPrefix "/shared" `
        -ServerSideEncryption AES256

    $splatParams.Parameters = $splatParams.Parameters + @(
        @{
            ParameterKey   = "DeploymentStyle";
            ParameterValue = "Full";
        },
        @{
            ParameterKey   = "EnvironmentKey";
            ParameterValue = (PXS-GetEnvironmentKey);
        },
        @{
            ParameterKey   = "XMattersSNS";
            ParameterValue = $globalStackOutputs.XMattersSNS
        }
    );

    # optionally add custom deployment parameters
    if ($CustomDeploymentParameters) {
        foreach ($customParam in $CustomDeploymentParameters.GetEnumerator()) {
            $parameterKey = $customParam.Name;
            $parameterValue = $customParam.Value;

            $existingParam = $splatParams.Parameters | Where -Property ParameterKey -eq $parameterKey
            if ($existingParam) {
                #override any existing parameters
                $existingParam.ParameterValue = $parameterValue;
            }
            else {
                # add new parameters
                $splatParams.Parameters = $splatParams.Parameters + @{
                    ParameterKey   = $parameterKey;
                    ParameterValue = $parameterValue;
                }
            }
        }
    }

    $primaryGlobalStackOutputs = $globalStackOutputs
    if ($desiredAWSRegion -ne "us-east-1") {
        # we're deploying the secondary stack, grab some values from the primary stack
        Set-DefaultAWSRegion -Region "us-east-1"
        $primaryGlobalStackOutputs = GetStackOutputs -stack (PXS-GetGlobalStack)
        # set the shell region back to the original
        Set-DefaultAWSRegion -Region $desiredAWSRegion
    }

    # Do CloudFront Things
    if ($primaryGlobalStackOutputs.CloudFrontDistribution) {
        $existingCloudfrontId = $primaryGlobalStackOutputs.CloudFrontDistribution
        Write-Host -ForegroundColor Green "Found Existing CloudFront Distribution: $existingCloudfrontId"
        $existingConfig = Get-CFDistributionConfig -Id $existingCloudfrontId
        $existingViewerRequest = $existingConfig.DefaultCacheBehavior.LambdaFunctionAssociations.Items | where { $_.EventType -eq ([Amazon.CloudFront.EventType]::ViewerRequest) }
        $existingOriginResponse = $existingConfig.DefaultCacheBehavior.LambdaFunctionAssociations.Items | where { $_.EventType -eq ([Amazon.CloudFront.EventType]::OriginResponse) }
        $existingOriginRequest = $existingConfig.DefaultCacheBehavior.LambdaFunctionAssociations.Items | where { $_.EventType -eq ([Amazon.CloudFront.EventType]::OriginRequest) }

        Write-Host -ForegroundColor Green "Using Existing Lamba Functions";
        Write-Host -ForegroundColor Green "Viewer Request: $existingViewerRequest";
        Write-Host -ForegroundColor Green "Origin Response: $existingOriginResponse";
        Write-Host -ForegroundColor Green "Origin Request: $existingOriginRequest";

        $splatParams.Parameters += @(
            @{
                ParameterKey   = "ExistingAddViewerRequestLambdaArn";
                ParameterValue = ($existingViewerRequest.LambdaFunctionArn) ?? "";
            },
            @{
                ParameterKey   = "ExistingOriginResponseLambdaARN";
                ParameterValue = ($existingOriginResponse.LambdaFunctionArn) ?? "";
            },
            @{
                ParameterKey   = "ExistingS3OriginRequestLambdaARN";
                ParameterValue = ($existingOriginRequest.LambdaFunctionArn) ?? "";
            }
        )
    }

    $splatParams.Parameters += @(
        @{
            ParameterKey   = "S3OriginDomainName";
            ParameterValue = ($globalStackOutputs.CDNS3OriginDomainName) ?? "";
        },
        @{
            ParameterKey   = "S3OriginAccessIdentity";
            ParameterValue = ($globalStackOutputs.CDNS3OriginAccessIdentity) ?? "";
        }
    )

    $splatParams.Tags += @{
        Key   = "athenahealth:stackid";
        Value = $stack.StackId;
    }

    # Deploy the actual stack this time.
    Write-Host -ForegroundColor Green "Deploying $stackName!"
    Write-Host -ForegroundColor Blue "Deployment Parameters:"
    $splatParams.GetEnumerator() | where {
        $_.Name -notin @("Parameters", "Tags")
    } | Format-Table | Out-String | Write-Host -ForegroundColor Blue

    Write-Host -ForegroundColor DarkGreen "CloudFormation Parameters:"
    $splatParams.Parameters | Select-Object ParameterKey, ParameterValue | Format-Table | Out-String | Write-Host -ForegroundColor DarkGreen

    Write-Host -ForegroundColor Magenta "Tags:"
    $splatParams.Tags | foreach {
        [PSCustomObject]$_
    } | Format-Table | Out-String | Write-Host -ForegroundColor Magenta

    Update-CFNStack @splatParams

    # Elastic load balancers & services can take a few minute to provision and start
    # Waiting 10 minutes - even though that seems like an eternity.
    PXS-WaitForUpdateWithRetry -TargetStatus UPDATE_COMPLETE -ErrorStatus UPDATE_ROLLBACK_COMPLETE

    # refresh stack
    $stack = PXS-GetStack
    Write-Host -ForegroundColor Green "Stack Outputs:"
    $stack.Outputs.GetEnumerator() | Format-Table | Out-String | Write-Host -ForegroundColor Green

    PX-ConfigureDotEnv

    $appNames = PXS-GetSubdirectoryNames -DirectoryPath $PX_APP_DIR

    if ($appNames.Count -gt 0) {
        foreach($appName in $appNames) {
            PX-PublishJavacriptApplication -appName $appName
            PXS-PublishVariationToLaunchDarkly -appName $appName
        }
    } else {
        Write-Output "The directory $PX_APP_DIR does not exist."
    }

    PX-CleanUpEnvironmentType
}

<#
.DESCRIPTION
  Cleans all Resources from Non-Prod Environments

  ### WARNING ### Do not call functions that pull the implicit configuration inside of this method.
#>
function PX-Clean {
    param(
        [Parameter(Mandatory = $false)]
        [EnvironmentConfig] $TargetConfig
    )
    PXS-ValidateDirectory

    $config = $TargetConfig
    if (!$TargetConfig) {
        $config = PX-GetEnvironmentConfig -SuppressCleaningWarning
        if ($config.EnvironmentType -ne [EnvironmentType]::Development) {
            throw "Will not implictly clean known environment; provide config explicitly!"
        }
    }

    Write-Host -ForegroundColor Magenta "Cleaning: $($config.EnvironmentKey)"

    $appNames = PXS-GetSubdirectoryNames -DirectoryPath $PX_APP_DIR
    if ($appNames.Count -gt 0) {
        foreach($appName in $appNames) {
            if ((PXS-GetGlobalPrefixForApp -appname $appName -EnvironmentConfig $config)) {
                $globalPrefix = PXS-GetGlobalPrefixForApp -appname $appName -EnvironmentConfig $config
                $envPrefix = PXS-GetEnvironmentPrefixForApp -appname $appName

                $accountType = $config.AccountType
                $launchDarklyEnv =  $accountType -eq [AccountType]::Prod ? $PX_LAUNCHDARKLY_PROD_ENV_KEY : $PX_LAUNCHDARKLY_NONPROD_ENV_KEY;

                PXS-LDCreateFlagIfNotExist -ProjKey $PX_LAUNCHDARKLY_SDK_PROJECT_KEY -FlagKey $globalPrefix -EnvName $launchDarklyEnv
                $flag = PXS-LDGetFeatureFlag -ProjKey $PX_LAUNCHDARKLY_SDK_PROJECT_KEY -FlagKey $globalPrefix -EnvName $launchDarklyEnv

                $variationIndex = $flag.variations.IndexOf( ($flag.variations | where { $_.value -eq $envPrefix }))
                Write-Host "Variation Index: $variationIndex"
                if ($variationIndex -gt 0) {
                    foreach ($env in $flag.environments.Keys) {
                        $currentWeight = ($flag.environments.$env.fallthrough.rollout.variations | where { $_.variation -eq $variationIndex }).weight
                        if ($currentWeight -and ($currentWeight -gt 0)) {
                            throw "$envPrefix still in use within LaunchDarkly.  Env: $env, Flag: $globalPrefix, Variation: $envPrefix"
                        }
                    }
                    PXS-LDRemoveVariationFromFlag -ProjKey $PX_LAUNCHDARKLY_SDK_PROJECT_KEY -FlagKey $globalPrefix -Variation $envPrefix -EnvName $launchDarklyEnv
                }
            }
        }
    } else {
        Write-Output "The directory $PX_APP_DIR does not exist."
    }

    $stack = PXS-GetCFNStackWithRetry $config.EnvironmentStackName
    $stackName = $stack.StackName
    $stackOutputs = GetStackOutputs -stack $stack

    Write-Host -ForegroundColor Yellow "Deleting $stackName"

    $flatResources = PXS-GetAllStackAndChildResources $config.EnvironmentStackName

    # Clean up buckets so delete doesn't fail
    $s3BucketResources = $flatResources | Where-Object {
        $_.ResourceType -eq "AWS::S3::Bucket"
    }
    foreach ($s3BucketResource in $s3BucketResources) {
        try {
            $bucketName = $s3BucketResource.PhysicalResourceId
            # do not delete cloudfront log buckets - only empty them.  Cloudfront wants to delete these when the distribution is deleted
            if ($bucketName.Contains("cloudfrontlogbucket")) {
                Write-Host "Emptying cloudfront logs bucket: $bucketName"
                Get-S3Object -BucketName $bucketName | ForEach-Object {
                    $key = $_.Key;
                    Remove-S3Object -BucketName $bucketName -Key $key -Force:$true
                }
                continue;
            }
            Remove-S3Bucket -BucketName $bucketName -DeleteBucketContent -Force
        }
        catch {
            $message = $_
            Write-Host -ForegroundColor Red "Emptying S3 Bucket Failed ($bucketName): $message"
        }
    }

    # Clean up CloudWatch alarms with prefix "$envStackName"
    $envStackName = $config.EnvironmentStackName
    $alarmNamePrefixStackName = "$envStackName"
    $cloudWatchAlarmsStackName = @(Get-CWAlarm -AlarmNamePrefix $alarmNamePrefixStackName)
    foreach ($alarm in $cloudWatchAlarmsStackName) {
        try {
            Remove-CWAlarm -AlarmName $alarm.AlarmName -Force
        }
        catch {
            Write-Host -ForegroundColor Red "Deleting CloudWatch Alarm Failed ($($alarm.AlarmName))"
        }
    }

    # Clean up CloudWatch alarms with prefix "TargetTracking-service/$envStackName"
    $alarmNamePrefixTargetTracking = "TargetTracking-service/$envStackName"
    $cloudWatchAlarmsTargetTracking = @(Get-CWAlarm -AlarmNamePrefix $alarmNamePrefixTargetTracking)
    foreach ($alarm in $cloudWatchAlarmsTargetTracking) {
        try {
            Remove-CWAlarm -AlarmName $alarm.AlarmName -Force
        }
        catch {
            Write-Host -ForegroundColor Red "Deleting CloudWatch Alarm Failed ($($alarm.AlarmName))"
        }
    }

    Remove-CFNStack -StackName ($stackName) -Force
}

function PXS-DeleteSecretIfPossible {
    param(
        [string] $SecretId
    )
    PXS-ValidateDirectory

    $deleteTag = New-Object Amazon.SecretsManager.Model.Tag
    $deleteTag.Key = "athenahealth:cleanup"
    $deleteTag.Value = "delete"

    # Secrets can be deleted by jenkins, but not by SAMLDeveloper.
    # Mark them for deletion in case they cannot be deleted by cloudformation if DELETE was initiated by SAMLDeveloper
    try {
        Update-SECSecret `
            -SecretId $SecretId `
            -Description "DELETE ME - deleted by PX-Clean"
        Add-SECResourceTag `
            -SecretId $SecretId `
            -Tag @($deleteTag)
    } catch {
        Write-Host -ForegroundColor Red "Cannot update secret $SecretId"
    }
    # try {
    #     Remove-SECSecret `
    #         -SecretId $SecretId `
    #         -DeleteWithNoRecovery $true `
    #         -Force
    # } catch {
    #     Write-Host -ForegroundColor Yellow "Cannot delete secret $SecretId"
    # }
}


#########################
# END INFRA MANAGEMENT
#########################


############
# BEGIN CONTENT PUBLISHING
############


<#
.DESCRIPTION
    Configure the environment for frontend
#>
function PX-ConfigureDotEnv {
    param (
        [Parameter(Mandatory = $false)]
        [switch] $RemoteMock
    )
    PXS-ValidateDirectory

    $environmentType = (PX-GetEnvironmentConfig).EnvironmentType

    $cloudDotEnv = @{}

    $cloudDotEnv | ConvertTo-Json | Write-Host

    $cloudDotEnv.GetEnumerator() | foreach {
        $_.Name + "=" + $_.Value
    } | Out-File -FilePath $PX_CLOUDDOTENV_PATH

    $cloudDotEnv.GetEnumerator() | foreach {
        $_.Name + "=" + $_.Value
    } | Out-File -FilePath $PX_LOCALDOTENV_PATH
}

<#
.DESCRIPTION
    Publishes static content
#>
function PX-PublishJavacriptApplication {
    param (
        [Parameter(Mandatory = $true)]
        [String] $appname
    )
    PXS-ValidateDirectory

    $config = PX-GetEnvironmentConfig
    $globalStack = PXS-GetCFNStackWithRetry -StackName $config.GlobalStackName

    Write-Host "Deploying static content for $appname to $($globalStack.StackName)"

    Push-Location $PX_FRONTEND_DIR
    try {
        # Load the static content,
        $envKey = (PX-GetEnvironmentConfig).EnvironmentKey;

        $domain = if (((PX-GetEnvironmentConfig).AccountType) -eq [AccountType]::NonProd)
        { $PX_AWS_ACCOUNTS.nonprod.RootDomain }
        else { $PX_AWS_ACCOUNTS.prod.RootDomain }

        $publicPath = "https://$appname-$envKey.$domain/$appname-$envKey/"

        Write-Host "Public Path = $publicPath"
        PXS-RunTool pnpm build "--filter=$appname -- --env PUBLIC_PATH=$publicPath --env ENV_KEY=$envKey"

        $bucketName = ($globalStack.Outputs | Where {
                $_.OutputKey -eq "CDNStaticAppBucketName"
            }).OutputValue

        $envPrefix = PXS-GetEnvironmentPrefixForApp -appname $appname;
        $globalPrefix = PXS-GetGlobalPrefixForApp -appname $appname;

        foreach ($prefix in @($envPrefix, $globalPrefix) | where { $_ -ne $null }) {
            Write-Host "Writing S3Object from $appName"
            Write-S3Object `
                -BucketName $bucketName `
                -Folder "apps/$appName/$((PX-GetEnvironmentConfig).EnvironmentKey)/dist" `
                -KeyPrefix "/$prefix/" `
                -Recurse `
                -ServerSideEncryption AES256
        }

        $globalCloudFrontID = ($globalStack.Outputs | Where {
                $_.OutputKey -eq "CloudFrontDistribution"
            }).OutputValue
        $environmentCloudFrontID = ((PXS-GetStack).Outputs | Where {
                $_.OutputKey -eq "CloudFrontDistribution"
            }).OutputValue

        foreach ($cfid in (@($globalCloudFrontID, $environmentCloudFrontID) | Where-Object { $_ -ne $null}) )  {
            New-CFInvalidation `
                -DistributionId $cfid `
                -Paths_Item "/*" `
                -Paths_Quantity 1 `
                -InvalidationBatch_CallerReference (Get-Date -Format "yyyyMMddhhmmss")
        }
    }
    finally {
        Pop-Location
    }
}

function PXS-PublishVariationToLaunchDarkly {
    param (
        [Parameter(Mandatory = $true)]
        [String] $appname
    )
    PXS-ValidateDirectory

    Write-Host "Publishing variation to launch darkly for $appname"

    $LD_ROLLOUT_WEIGHT_MAX = 100000;

    $config = PX-GetEnvironmentConfig

    $globalPrefix = PXS-GetGlobalPrefixForApp -appname $appname;
    $launchDarklyEnv = ($config.AccountType -eq [AccountType]::Prod) ? $PX_LAUNCHDARKLY_PROD_ENV_KEY : $PX_LAUNCHDARKLY_NONPROD_ENV_KEY;

    if ($globalPrefix) {
        $envPrefix = PXS-GetEnvironmentPrefixForApp -appname $appname;

        PXS-LDCreateFlagIfNotExist -ProjKey $PX_LAUNCHDARKLY_SDK_PROJECT_KEY -FlagKey $globalPrefix -EnvName $launchDarklyEnv
        PXS-LDAddVariationToFlag -ProjKey $PX_LAUNCHDARKLY_SDK_PROJECT_KEY -FlagKey $globalPrefix -Variation $envPrefix -EnvName $launchDarklyEnv

        if ($config.EnvironmentType -in @(
                [EnvironmentType]::DevmainMirror,
                [EnvironmentType]::DevmainFeature,
                [EnvironmentType]::Prodmirror,
                [EnvironmentType]::Prodsupport,
                [EnvironmentType]::ClientTraining,
                [EnvironmentType]::Preview,
                [EnvironmentType]::Sandbox,
                [EnvironmentType]::Salesdemo
            )) {
            PXS-LDUpdateRolloutTargets -ProjKey $PX_LAUNCHDARKLY_SDK_PROJECT_KEY -FlagKey $globalPrefix -EnvName $launchDarklyEnv -Weights @{
                $envPrefix = $LD_ROLLOUT_WEIGHT_MAX;
            }
        }
        elseif ($config.EnvironmentType -in @(
                [EnvironmentType]::CandidateMirror
            )) {

            $flag = PXS-LDGetFeatureFlag -ProjKey $PX_LAUNCHDARKLY_SDK_PROJECT_KEY -FlagKey $globalPrefix -EnvName $launchDarklyEnv
            $rollout = $flag.environments[$launchDarklyEnv].fallthrough.rollout
            $variations = $flag.variations

            # make sure the current configuration is ready for a deployment!
            $inUseVariations = ($rollout.variations | where { $_.weight -eq $LD_ROLLOUT_WEIGHT_MAX })
            if ($inUseVariations.Count -eq 1) {

                $previousPrefix = $variations[$inUseVariations[0].variation].value

                foreach ($weight in @(.05, .1, .2, .5, 1)) {
                    $newWeight = [convert]::ToInt32($LD_ROLLOUT_WEIGHT_MAX * $weight)
                    $oldWeight = $LD_ROLLOUT_WEIGHT_MAX - $newWeight

                    PXS-LDUpdateRolloutTargets -ProjKey $PX_LAUNCHDARKLY_SDK_PROJECT_KEY -FlagKey $globalPrefix -EnvName $launchDarklyEnv -Weights @{
                        $envPrefix      = $newWeight;
                        $previousPrefix = $oldWeight;
                    }

                    Start-Sleep -Seconds 30
                }
            }
            else {
                throw "$globalPrefix is in invalid state - manually correct it in LaunchDarkly.
                Expected rollout to be fully targeting a single variation.
                Was: $($rollout | ConvertTo-Json)"
            }
        }
        elseif ($config.EnvironmentType -eq [EnvironmentType]::Production) {
            Write-Host "For Production Environment, launch darkly targets must be manually updated through launchdarkly.com"
        }
        else {
            throw "$($config.EnvironmentType) - Not implemented for PXS-PublishVariationToLaunchDarkly"
        }
    }
    else {
        Write-Host -ForegroundColor Yellow "Not publishing to launch darkly - no global prefix found."
    }
}

############
# END CONTENT PUBLISHING
############

function PXS-GetStacksForEnvironmentType {
    param(
        [Parameter(Mandatory = $true)]
        [EnvironmentType] $EnvironmentType
    )
    PXS-ValidateDirectory

    $stacks = PXS-GetCFNStackWithRetry

    $filteredStacks = $stacks | where {
        $tags = GetTagsFromStackAsHash $_

        return $tags."athenahealth:function" -eq $PX_AWS_TAGS.Function `
            -and $tags."athenahealth:environment" -eq $EnvironmentType.ToString().ToLower() `
            -and $_.ParentId -eq $null
    }

    return $filteredStacks
}

function PX-CleanUpEnvironmentType {
    PXS-ValidateDirectory

    $EnvironmentType = (PX-GetEnvironmentConfig -SuppressCleaningWarning).EnvironmentType

    $devmainStacksToKeep = 1
    $prodStacksToKeep = 4
    $allOtherStacksToKeep = 2

    $stacksToDelete = @()
    $numStacksToKeep = 0
    # Devmain Strategy: Delete all but the latest stack.
    if ($EnvironmentType -in @(
            [EnvironmentType]::DevmainMirror,
            [EnvironmentType]::DevmainFeature
        )) {
        $numStacksToKeep = $devmainStacksToKeep
    }
    elseif ($EnvironmentType -in @(
            [EnvironmentType]::CandidateMirror,
            [EnvironmentType]::CandidateRegression,
            [EnvironmentType]::ProdMirror,
            [EnvironmentType]::ProdSupport,
            [EnvironmentType]::ClientTraining,
            [EnvironmentType]::Preview,
            [EnvironmentType]::Salesdemo,
            [EnvironmentType]::Sandbox
        )) {
        $numStacksToKeep = $allOtherStacksToKeep
    }
    elseif ($EnvironmentType -in @(
            [EnvironmentType]::Production
        )) {
        $numStacksToKeep = $prodStacksToKeep
    }
    elseif ($EnvironmentType -eq [EnvironmentType]::Development) {
        $numStacksToKeep = 0
    }
    else {
        throw "$EnvironmentType - Not implemented for PX-CleanUpEnvironmentType"
    }

    $allStacks = PXS-GetStacksForEnvironmentType $EnvironmentType
    $stacksToDelete = PXS-GetStacksToDelete `
        -EnvironmentType $EnvironmentType `
        -allStacks $allStacks `
        -numStacksToKeep $numStacksToKeep `
        -UtcNow (Get-Date).ToUniversalTime()

    foreach ($delete in $stacksToDelete) {
        try {
            Write-Host "Deleting $($delete.StackName)"
            $config = PX-GetEnvironmentConfig -SuppressCleaningWarning;
            $config.EnvironmentStackName = $delete.StackName;
            $config.EnvironmentKey = $delete.StackName.Substring($PX_ENVIRONMENTSTACK_BASE.Length);
            PX-Clean $config
        }
        catch {
            Write-Host -ForegroundColor Red "Failed to delete $($delete.StackName)"
            Write-Host -ForegroundColor Red $_
        }
    }
}

function PXS-GetStacksToDelete {
    param(
        [EnvironmentType]
        $EnvironmentType,
        [Object[]]
        $allStacks,
        [int]
        $numStacksToKeep,
        [DateTime]
        $UtcNow
    )

    PXS-ValidateDirectory

    $stacksById = @{}
    foreach ($stack in $allStacks) {
        $stacksById.add($stack.StackId, $stack)
    }

    $stacksToDelete = @($stacksById.Values `
        | Where-Object { $_.StackStatus -in ("DELETE_FAILED") }) # start with all stacks that are in a failed state

    $stacksToDelete `
        | Where-Object { $stacksById.ContainsKey($_.StackId)} `
        | ForEach-Object { $stacksById.Remove($_.StackId) }

    # special logic to determine what dev stacks to delete
    if ($EnvironmentType -eq [EnvironmentType]::Development) {
        # best effort delete all of the expired stacks.
        foreach ($devStack in $stacksById.Values) {
            $tags = GetTagsFromStackAsHash $devStack
            if ([DateTime]::ParseExact($tags.DeleteAfter, $deleteAfterTimestampFormat, $null) -lt $UtcNow) {
                $stacksToDelete += $devStack
            }
        }
    }
    else {
        # we're just keeping a set number of successful stacks
        $stacksToDelete += $stacksById.Values `
        | Where-Object { $_.StackStatus -in ("CREATE_COMPLETE", "UPDATE_COMPLETE") } `
        | Sort-Object -Property LastUpdatedTime -Descending `
        | Select-Object -Skip $numStacksToKeep
    }

    $stacksToDelete `
        | Where-Object { $stacksById.ContainsKey($_.StackId)} `
        | ForEach-Object { $stacksById.Remove($_.StackId) }

    $daysToKeepRollbackCompleteStacks = 2
    if ($EnvironmentType -eq [EnvironmentType]::Development `
        -or @($stacksById.Values.Count -ge $numStacksToKeep)) {
        # also delete failed stack deployments that haven't been updated in the last 2 days
        $stacksToDelete += @($stacksById.Values `
            | Where-Object {
                $_.StackStatus -eq "UPDATE_ROLLBACK_COMPLETE" `
                -and $_.LastUpdatedTime.ToUniversalTime() -lt $UtcNow.AddDays(-1 * $daysToKeepRollbackCompleteStacks)
            })
    }

    return , $stacksToDelete;
}
