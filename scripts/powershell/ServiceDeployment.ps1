<#
.DESCRIPTION
    Deploys global resources

.PARAMETER SuppressWarning
    MUST be passed when using the shared global stack
#>
function PXS-DeployGlobal {
    param (
        [Parameter(Mandatory = $false)]
        [switch] $SuppressWarning
    )
    PXS-ValidateDirectory

    $desiredAWSRegion = PXS-GetCurrentRegion

    $config = PX-GetEnvironmentConfig

    if (!$SuppressWarning -and !$config.GlobalStackSuffix) {
        throw "You are attempting to deploy the global stack.  If this is intentional, pass -SuppressWarning.";
    }

    $templateBody = Get-Content -Raw "$PX_CLOUDFORMATION_DIR/global/aws.json"
    $jsonParameters = @()

    $stackTags = GetStackTags;
    $stackTags = $stackTags + @{
        Key   = "athenahealth:environment";
        Value = "global";
    } + @{
        Key   = "athenahealth:stackname";
        Value = $config.GlobalStackName;
    }

    if ($config.GlobalStackSuffix) {
        $jsonParameters += @{
            ParameterKey   = "EnvironmentSuffix";
            ParameterValue = $config.GlobalStackSuffix;
        }

        # Add delete after tag for temporal environments.
        $expiration = ((Get-Date).ToUniversalTime().AddDays(7))
        $stackTags += @{
            Key   = "DeleteAfter";
            Value = $expiration.ToString($deleteAfterTimestampFormat);
        }
    }

    $jsonParameters += @(
        @{
            ParameterKey   = "RepoAbbr";
            ParameterValue = $PX_REPO_ABBR.ToLower();
        },
        @{
            ParameterKey   = "XMattersJiraGroup";
            ParameterValue = $PX_AWS_TAGS.Team;
        },
        @{
            ParameterKey   = "ProdTeamEmail";
            ParameterValue = $PX_TEAMS_EMAILS.Prod;
        },
        @{
            ParameterKey   = "NonProdTeamEmail";
            ParameterValue = $PX_TEAMS_EMAILS.NonProd;
        }
    )

    if ($desiredAWSRegion -ne "us-east-1") {
        # we're deploying the secondary stack, grab some values from the primary stack
        Set-DefaultAWSRegion -Region "us-east-1"
        $globalStackOutputs = GetStackOutputs -stack (PXS-GetGlobalStack)
        $cloudfrontOAI = $globalStackOutputs.CDNS3OriginAccessIdentity

        $jsonParameters += @(
            @{
                ParameterKey   = "ExistingCloudFrontOAI";
                ParameterValue = $cloudfrontOAI;
            }
        )
        # set the shell region back to the original
        Set-DefaultAWSRegion -Region $desiredAWSRegion
    }

    $splatParams = @{
        StackName    = $config.GlobalStackName;
        TemplateBody = $templateBody;
        Tags         = $stackTags;
        Capability   = "CAPABILITY_NAMED_IAM";
        Parameters   = $jsonParameters;
    }

    # Create stack if it doesn't exist so we can put the base resources in it
    try {
        $stack = PXS-GetCFNStackWithRetry -StackName $config.GlobalStackName
    }
    catch {
        Write-Host -ForegroundColor Green "$( $config.GlobalStackName ) does not exist, creating base resources."
        New-CFNStack @splatParams

        Write-Host -ForegroundColor Green "Waiting for $( $config.GlobalStackname ) to complete."
        PXS-WaitForUpdateWithRetry -TargetStatus CREATE_COMPLETE -ErrorStatus ROLLBACK_COMPLETE -StackName $config.GlobalStackName -Timeout (30*60) # intial create takes a while
    }

    # Get the stack so we can use outputs for loading paramters
    $stack = PXS-GetCFNStackWithRetry -StackName $config.GlobalStackName
    $stackOutputs = GetStackOutputs -stack $stack

    $bucketName = $stackOutputs.DeploymentBucketName

    # Load the S3 files for CF templates
    Write-S3Object `
        -BucketName $bucketName `
        -Folder "$PX_CLOUDFORMATION_DIR/global" `
        -KeyPrefix / `
        -ServerSideEncryption AES256

    Write-S3Object `
        -BucketName $bucketName `
        -Folder "$PX_CLOUDFORMATION_DIR/shared" `
        -KeyPrefix "/shared" `
        -ServerSideEncryption AES256


    $splatParams.Parameters += @(
        @{
            ParameterKey   = "DeploymentStyle";
            ParameterValue = "Full";
        }
    )

    $splatParams.Tags += @{
        Key   = "athenahealth:stackid";
        Value = $stack.StackId;
    }

    $firstTimeDeploy = $true
    if ( $stackOutputs.CDNViewerRequestLambdaArn -and $stackOutputs.CDNOriginResponseLambdaArn -and $stackOutputs.CDNS3OriginRequestLambdaArn ) {
        # if this is not the first time deploying the stack, update the lambda functions before passing into stack update
        $firstTimeDeploy = $false
        PXS-PublishGlobalCDNLambda -SuppressWarning:$SuppressWarning
    }

    if ($stackOutputs.CloudFrontDistribution) {
        $existingCloudfrontId = $stackOutputs.CloudFrontDistribution
        Write-Host -ForegroundColor Green "Found Existing CloudFront Distribution: $existingCloudfrontId"
        $existingConfig = Get-CFDistributionConfig -Id $existingCloudfrontId
        $existingViewerRequest = $existingConfig.DefaultCacheBehavior.LambdaFunctionAssociations.Items | where { $_.EventType -eq ([Amazon.CloudFront.EventType]::ViewerRequest) }
        $existingOriginResponse = $existingConfig.DefaultCacheBehavior.LambdaFunctionAssociations.Items ?? @() | where { $_.EventType -eq ([Amazon.CloudFront.EventType]::OriginResponse) }
        $existingOriginRequest = $existingConfig.DefaultCacheBehavior.LambdaFunctionAssociations.Items ?? @() | where { $_.EventType -eq ([Amazon.CloudFront.EventType]::OriginRequest) }

        Write-Host -ForegroundColor Green "Using Existing Lambda Functions";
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

    Write-Host -ForegroundColor Green "Deploying $( $config.GlobalStackName )";
    Write-Host -ForegroundColor Blue "Deployment Parameters:"
    $splatParams.GetEnumerator() | where { $_.Name -notin @("Parameters", "Tags") } | Format-Table | Out-String | Write-Host -ForegroundColor Blue

    Write-Host -ForegroundColor DarkGreen "CloudFormation Parameters:"
    $splatParams.Parameters | Select-Object ParameterKey, ParameterValue | Format-Table | Out-String | Write-Host -ForegroundColor DarkGreen

    Write-Host -ForegroundColor Magenta "Tags:"
    $splatParams.Tags | foreach { [PSCustomObject]$_ } | Format-Table | Out-String | Write-Host -ForegroundColor Magenta

    Update-CFNStack @splatParams

    PXS-WaitForUpdateWithRetry -TargetStatus UPDATE_COMPLETE -ErrorStatus UPDATE_ROLLBACK_COMPLETE -StackName $config.GlobalStackName -Timeout (30*60) # intial create takes a while

    if ( $stackOutputs.CDNViewerRequestLambdaArn -and $stackOutputs.CDNOriginResponseLambdaArn -and $stackOutputs.CDNs3OriginRequestLambdaArn ) {
        PXS-PublishGlobalCDNLambda -SuppressWarning:$SuppressWarning
    }

    # refresh stack & outputs
    $stack = PXS-GetCFNStackWithRetry -StackName $config.GlobalStackName
    $stackOutputs = GetStackOutputs -stack $stack
    Write-Host -ForegroundColor Green "Stack Outputs:"
    $stack.Outputs.GetEnumerator() | Format-Table | Out-String | Write-Host -ForegroundColor Green

    if ($firstTimeDeploy -and (PXS-GetCurrentRegion) -eq "us-east-1") {
        # we just deployed the stack with the base lambda code - basically "hello world" functions
        # then when the stack was done, deployed the updated lambda code with the real function logic
        # now we need to deploy cloudformation again, passing in the latest versions of the lambda functions that actually do work
        Write-Host "Redeploying global stack to use latest lambda functions..." -ForegroundColor DarkYellow
        PXS-DeployGlobal -SuppressWarning
    }
}

<#
.DESCRIPTION
    Configure the environment for frontend
#>
function PXS-ConfigureCDNDotEnv {
    PXS-ValidateDirectory

    $config = PX-GetEnvironmentConfig
    $paramStoreKey = "/px/$($config.AccountType.ToString().ToLower())/launchdarkly.client.secret"
    Write-Host "Getting parameter store key $paramStoreKey" -ForegroundColor Green
    $sdkKey = Get-SSMParameter -Name $paramStoreKey -WithDecryption $true
    @{
        LAUNCHDARKLY_SDK_KEY = $sdkKey.Value
    }.GetEnumerator() | foreach { $_.Name + "=" + $_.Value } | Out-File -FilePath "$PX_CDN_DIR/.cloud.env"

}

<#
.DESCRIPTION
  Publish the CDN Lamba@Edges and attach them to the CloudFront instance
#>
function PXS-PublishGlobalCDNLambda {
    param (
        [Parameter(Mandatory = $false)]
        [switch] $SuppressWarning
    )
    PXS-ValidateDirectory

    PXS-ConfigureCDNDotEnv

    $config = PX-GetEnvironmentConfig

    if (!$SuppressWarning -and !$config.GlobalStackSuffix) {
        throw "You are attempting to deploy the global stack.  If this is intentional, pass -SuppressWarning.";
    }

    Push-Location "$PX_CDN_DIR"

    try {
        PXS-RunTool pnpm build

        $stack = PXS-GetCFNStackWithRetry -StackName $config.GlobalStackName
        $stackOutputs = GetStackOutputs -stack $stack

        $cfnId = $stackOutputs.CloudFrontDistribution

        # Viewer Request
        $viewerRequestArn = $stackOutputs.CDNViewerRequestLambdaArn
        $viewerRequestVersions = PXS-PublishLambdaIfNewer -LambdaName "ViewerRequest" -LambdaArn $viewerRequestArn

        $viewRequest = New-Object -TypeName  Amazon.CloudFront.Model.LambdaFunctionAssociation
        $viewRequest.EventType = [Amazon.CloudFront.EventType]::ViewerRequest
        $viewRequest.LambdaFunctionArn = $viewerRequestVersions[-1].FunctionArn

        # Origin Response
        $originResponseArn = $stackOutputs.CDNOriginResponseLambdaArn
        $originResponseVersions = PXS-PublishLambdaIfNewer -LambdaName "OriginResponse" -LambdaArn $originResponseArn

        $originResponse = New-Object -TypeName  Amazon.CloudFront.Model.LambdaFunctionAssociation
        $originResponse.EventType = [Amazon.CloudFront.EventType]::OriginResponse
        $originResponse.LambdaFunctionArn = $originResponseVersions[-1].FunctionArn

        # s3 Request
        $originRequestArn = $stackOutputs.CDNS3OriginRequestLambdaArn
        $s3originRequestVersions = PXS-PublishLambdaIfNewer -LambdaName "S3OriginRequest" -LambdaArn $originRequestArn

        $s3OriginRequest = New-Object -TypeName  Amazon.CloudFront.Model.LambdaFunctionAssociation
        $s3OriginRequest.EventType = [Amazon.CloudFront.EventType]::OriginRequest
        $s3OriginRequest.LambdaFunctionArn = $s3originRequestVersions[-1].FunctionArn

        # Associate functions with CF behavior
        $associations = New-Object -TypeName Amazon.CloudFront.Model.LambdaFunctionAssociations
        $associations.Items.Add($viewRequest)
        $associations.Items.Add($originResponse)
        $associations.Items.Add($s3OriginRequest)
        $associations.Quantity = 3

        $dcResponse = Get-CFDistributionConfig -Id $cfnId -Select '*'
        $distConfig = $dcResponse.DistributionConfig
        $etag = $dcResponse.ETag
        $distConfig.DefaultCacheBehavior.LambdaFunctionAssociations = $associations

        PXS-WaitForLambdaFunctionReplication -LambdaArns @( $viewRequest.LambdaFunctionArn, $originResponse.LambdaFunctionArn, $s3OriginRequest.LambdaFunctionARN )

        PXS-UpdateCDNConfig -Id $cfnId -ETag $etag -Config $distConfig

        # Trigger invalidation to clear cached responses prior to deployment
        New-CFInvalidation `
            -DistributionId $cfnId `
            -Paths_Item "/*" `
            -Paths_Quantity 1 `
            -InvalidationBatch_CallerReference (Get-Date -Format "yyyyMMddhhmmss")

    }
    finally {
        Pop-Location
    }
}

<#
.DESCRIPTION
    Takes an array of lambda ARNs and confirms that all are in the "Active" state before proceeding.
    If one is not "Active" then the function sleeps and polls status again.
    Lambda@Edge functions take some time to replicate and any attempt to use or reference them during this replication phase will result in an error.
#>
function PXS-WaitForLambdaFunctionReplication {
    param (
        [string[]] $LambdaArns
    )
    PXS-ValidateDirectory

    if ($LambdaArns.Length -eq 0) {
        throw "You must provide at least one lambda arn to wait on"
    }
    $stopwatch = [system.diagnostics.stopwatch]::StartNew()
    for ($i = 0; $i -lt 10; $i++) {
        $lambdasReady = $true
        foreach ( $lambdaArn in $LambdaArns) {
            $lambdaState = (Get-LMFunction -FunctionName $lambdaArn).Configuration.State
            if ($lambdaState -ne "Active") {
                Write-Host -ForegroundColor Magenta "Need to wait for $lambdaArn to be come `Active` - current state is $lambdaState"
                $lambdasReady = $false
            }
        }
        if ($lambdasReady -eq $true) {
            Write-Host "All functions ready"
            Write-Host "Waited $($stopwatch.ElapsedMilliseconds)ms" -ForegroundColor Yellow
            return
        }
        Write-Host "Waiting for lambdas to be ready"
        Start-Sleep 5
        Write-Host "Waited $($stopwatch.ElapsedMilliseconds)ms" -ForegroundColor Yellow
    }
    throw "Gave up waiting for lambda@edge replication.  Wait a few minutes and retry the last operation."
}

function PXS-PublishLambdaIfNewer {
    param (
        [Parameter(Mandatory = $true)]
        [String] $LambdaName,

        [Parameter(Mandatory = $true)]
        [String] $LambdaArn,

        [Parameter(Mandatory = $false)]
        [String] $WorkingDirectory = $PX_CDN_DIR
    )
    PXS-ValidateDirectory

    Push-Location "$WorkingDirectory"

    try {
        $currentlyDeployedFileHash = -1;
        # Publish $LambdaName function for GraphQL CloudFront Distribution (but don't associate, that will be done in the environment deployment)
        $lambdaVersions = Get-LMVersionsByFunction $LambdaArn
        Invoke-WebRequest (Get-LMFunction $lambdaVersions[-1].FunctionArn).Code.Location -OutFile ./dist/Current.$LambdaName.Zip
        Expand-Archive ./dist/Current.$LambdaName.Zip -DestinationPath ./dist/Current.$LambdaName

        if (Test-Path ./dist/Current.$LambdaName/$LambdaName.js) {
            $currentlyDeployedFileHash = (Get-Content -Raw ./dist/Current.$LambdaName/$LambdaName.js).GetHashCode()
        }
        $newFileHash = (Get-Content -Raw ./dist/$LambdaName.js).GetHashCode()

        Write-Host -ForegroundColor Magenta "Hashes new: $newFileHash - current: $currentlyDeployedFileHash"
        # If latest is not the same as the latest published; publish
        if ($newFileHash -ne $currentlyDeployedFileHash) {
            Write-Host -ForegroundColor Yellow "$LambdaArn being updated."
            Update-LMFunctionCode -FunctionName $LambdaArn -Zipfile (Get-Content -AsByteStream -Raw ./dist/$LambdaName.zip) -PublishVersion $true
        }
        else {
            Write-Host -ForegroundColor Green "$LambdaArn is up-to-date using current version."
        }
    }
    finally {
        Pop-Location
    }

    return Get-LMVersionsByFunction $LambdaArn

}

function PXS-GetGlobalDevStacksToDelete {
    param(
        [Parameter(Mandatory = $true)]
        [Object[]] $AllStacks,
        [Parameter(Mandatory = $false)]
        [DateTime] $UtcNow = (Get-Date).ToUniversalTime()
    )
    PXS-ValidateDirectory

    $stacksToDelete = @()

    foreach ($stack in $allStacks) {
        $tags = GetTagsFromStackAsHash $stack

        $isGlobalDev = $stack.StackName.StartsWith("$PX_GLOBALSTACKNAME_BASE-");
        $isCorrectService = $tags."athenahealth:repoabbr" -eq "$PX_REPO_ABBR"
        $isParentStack = $null -eq $stack.ParentId;
        $isExpired = $false
        [datetime] $deleteAfter = $UtcNow
        if ($isGlobalDev -and $tags.DeleteAfter -and 
            [DateTime]::TryParseExact(
                $tags.DeleteAfter, 
                $deleteAfterTimestampFormat, 
                $null, 
                [System.Globalization.DateTimeStyles]::None,
                [ref]$deleteAfter)) {
            Write-Host "$($stack.StackName) - DeleteAfter: $($tags.DeleteAfter)" -ForegroundColor Magenta
            $isExpired = $deleteAfter -lt $UtcNow
        }

        if ($isGlobalDev -and $isCorrectService -and $isParentStack -and $isExpired) {
            $stacksToDelete += $stack
        }
    }

    # Coerce the returned value to be an array
    return , $stacksToDelete
}

<#
.DESCRIPTION
    Cleans up any leftover dev global stacks
#>
function PX-CleanUpGlobalStacks {
    param(
        [Parameter(Mandatory = $false)]
        [switch] $WhatIf
    )

    PXS-ValidateDirectory

    $config = PX-GetEnvironmentConfig

    if ($config.AccountType -eq [AccountType]::Prod) {
        throw "No cleanup done for prod account"
    }

    $allStacks = PXS-GetCFNStackWithRetry
    $stacksToDelete = PXS-GetGlobalDevStacksToDelete -AllStacks $allStacks

    foreach ($delete in $stacksToDelete) {
        if ($WhatIf) {
            Write-Host "Would clean $($delete.StackName)"
        }
        else {
            try {
                Write-Host "Deleting $($delete.StackName)"
                $globalStackSuffix = $delete.StackName.Substring("$PX_GLOBALSTACKNAME_BASE-".Length);

                $config = PX-GetEnvironmentConfig -SuppressCleaningWarning
                $config.EnvironmentKey = 'GlobalDevCleaner'
                $config.GlobalStackSuffix = $globalStackSuffix
                $config.GlobalStackName = $delete.StackName

                PXS-CleanGlobal -TargetConfig $config
            }
            catch {
                Write-Host -ForegroundColor Red "Failed to delete $($delete.StackName)"
                Write-Host -ForegroundColor Red $_
            }
        }
    }
}

<#
.DESCRIPTION
    Cleans up a previous deployment of PXS-DeployGlobal
#>
function PXS-CleanGlobal {
    param (
        [Parameter(Mandatory = $false)]
        [EnvironmentConfig] $TargetConfig,
        [Parameter(Mandatory = $false)]
        [switch] $SuppressWarning
    )
    PXS-ValidateDirectory

    $config = $TargetConfig
    if (!$TargetConfig) {
        $config = PX-GetEnvironmentConfig -SuppressCleaningWarning
        if (!$config.GlobalStackSuffix) {
            throw "Will not implictly clean known global environment; provide config explicitly!"
        }
    }

    if (!$SuppressWarning -and !$config.GlobalStackSuffix) {
        throw "You are attempting to clean the global stack.  This is not allowed.";
    }

    $stack = PXS-GetCFNStackWithRetry -StackName $config.GlobalStackName
    $stackOutputs = GetStackOutputs -stack $stack

    Write-Host -ForegroundColor Yellow "Deleting $($config.GlobalStackName)"

    $flatResources = PXS-GetAllStackAndChildResources $config.GlobalStackName

    # Clean up buckets so delete doesn't fail
    $flatResources | where {
        $_.ResourceType -eq "AWS::S3::Bucket"
    } | foreach {
        try {
            Remove-S3Bucket -BucketName $_.PhysicalResourceId -DeleteBucketContent -Force
        }
        catch {
            Write-Host -ForegroundColor Red "Emptying S3 Bucket Failed ($_)"
        }
    }

    $bucketsToDelete = @(
        $stackOutputs.DeploymentBucketName
    );

    # clean up IAM role
    try {
        Get-IAMRolePolicies -RoleName $stackOutputs.SAEDeliveryStreamRoleName | foreach {
            Remove-IAMRolePolicy -RoleName $stackOutputs.SAEDeliveryStreamRoleName -PolicyName $_ -Force
        }
        Remove-IAMRole -RoleName $stackOutputs.SAEDeliveryStreamRoleName -Force
    }
    catch {
        Write-Host -ForegroundColor Red "Removing IAM Roles Failed!!!"
    }

    if ($stackOutputs.RedisConnectionSecretARN) {
        $SecretId = $stackOutputs.RedisConnectionSecretARN
        try {
            Update-SECSecret `
                -SecretId $SecretId `
                -Description "DELETE ME - deleted by PXS-CleanGlobal" `
                -SecretString "{}"
        } catch {
            Write-Host -ForegroundColor Red "Cannot update secret $SecretId"
        }
    }

    $cloudWatchKMSKeyArn = $stackOutputs.CloudWatchKMSKeyArn
    try {
        PXS-MarkKMSKeyForDeletion -KeyId $cloudWatchKMSKeyArn
    } catch {
        Write-Host -ForegroundColor Red "Cannot update KMS key $cloudWatchKMSKeyArn"
    }
    $xMattersSNSKMSKeyArn = $stackOutputs.XMattersSNSKMSKeyArn
    try {
        PXS-MarkKMSKeyForDeletion -KeyId $xMattersSNSKMSKeyArn
    } catch {
        Write-Host -ForegroundColor Red "Cannot update KMS key $xMattersSNSKMSKeyArn"
    }

    Remove-CFNStack -StackName ($config.GlobalStackName) -Force
}
