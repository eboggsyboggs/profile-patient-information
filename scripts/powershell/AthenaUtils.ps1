. "$PSScriptRoot/Constants.ps1"

function PXS-IsOnJenkins {
    PXS-ValidateDirectory

    return $ENV:JENKINS_URL -ne $null;
}

function ReplaceVariablesInFile {
    param(
        [Parameter(Mandatory=$true)]
        [string] $FileName,

        [Parameter(Mandatory=$true)]
        [hashtable] $Variables
    )

    $Variables.GetEnumerator() `
        | foreach {
            [System.Environment]::SetEnvironmentVariable($_.Key, $_.Value, [System.EnvironmentVariableTarget]::Process)
        }

    return gc $FileName `
    | foreach { [Environment]::ExpandEnvironmentVariables($_) }
}

<#
.DESCRIPTION
  Default tags for a stack.
#>
function GetStackTags {
    PXS-ValidateDirectory

    if ((PXS-IsOnJenkins)) {
        $creator = $env:JENKINS_URL
    }
    else {
        $creator = $env:UserName ?? $env:USER
    }

    return @{
        "athenahealth:creator"  = $creator;
        "athenahealth:function" = $PX_AWS_TAGS.Function;
        "athenahealth:product"  = $PX_AWS_TAGS.Product;
        "athenahealth:zone"     = $PX_AWS_TAGS.Zone;
        "athenahealth:team"     = $PX_AWS_TAGS.Team;
        "athenahealth:repoabbr" = $PX_AWS_TAGS.Repo;
    }.GetEnumerator() | % { @{ Key = $_.Name; Value = $_.Value; } }
}

<#
.DESCRIPTION
    Helper to get VPC configuration for the current account.
#>
function PXS-GetVPCHelper {
    PXS-ValidateDirectory

    $vpc = Get-EC2Vpc -Filter @{
        Name   = "tag:Name";
        Values = "StandardVpc";
    }

    $subnets = Get-EC2Subnet `
    | where -Property VpcId -EQ $vpc.VpcId

    # ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠
    # The subnets need to maintain the same ordering across deployments.
    # Otherwise, the API Gateway VPC link gets recreated, BREAKING ALL PAST DEPLOYMENTS.
    # ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠ ⚠

    $privateSubnets = $subNets `
    | where { $_.Tags | where { ($_.Key -eq 'aws:cloudformation:logical-id') -and ($_.Value -like '*Private*') } } `
    | sort-object -Property SubnetId

    $publicSubnets = $subNets `
    | where { $_.Tags | where { ($_.Key -eq 'aws:cloudformation:logical-id') -and ($_.Value -like '*Public*') } } `
    | sort-object -Property SubnetId

    $athenaNetSG = Get-EC2SecurityGroup `
    | where -Property GroupName -EQ "AthenaStandardSecurityGroup"

    return @{
        VPC                         = $vpc;
        PrivateSubnets              = $privateSubnets;
        PublicSubnets               = $publicSubnets;
        AthenaStandardSecurityGroup = $athenaNetSG;
    }
}

<#
.DESCRIPTION
    Helper to run a local tool with logging

.PARAMETER Tool
    The executable to run

.PARAMETER ArgumentList
    The list of arguments to pass to the $Tool
#>
function PXS-RunTool {
    param (
        [Parameter(Mandatory = $true)]
        [string] $Tool,

        [Parameter(Mandatory = $true, ValueFromRemainingArguments = $true)]
        [string[]] $ArgumentList
    )
    PXS-ValidateDirectory

    Write-Host `
        -ForegroundColor DarkYellow `
        "BEGIN: tool: $Tool, args: [$ArgumentList]"

    $processResult = Start-Process `
        -FilePath $Tool `
        -ArgumentList $ArgumentList `
        -NoNewWindow `
        -PassThru `
        -Wait

    Write-Host `
        -ForegroundColor DarkYellow `
        "END: tool: $Tool, args: [$ArgumentList], result: $( $processResult.ExitCode -eq 0 ? 'SUCCESS' : 'FAILED' )."

    if ($processResult.ExitCode -ne 0) {
        throw "Tool ($Tool) Failed!!!"
    }
}

function PXS-InstallFrontendDependencies {
    PXS-ValidateDirectory

    Push-Location "$PX_FRONTEND_DIR"
    Write-Host "Installing Frontend Dependencies"
    try {
        PXS-RunTool pnpm i
    }
    finally {
        Pop-Location
    }
}


function PXS-InstallCDNDependencies {
    PXS-ValidateDirectory

    Push-Location "$PX_CDN_DIR"
    Write-Host "Installing CDN Dependencies"
    try {
        PXS-RunTool pnpm i "--ignore-workspace"
    }
    finally {
        Pop-Location
    }
}

<#
.DESCRIPTION
    Gets the stack for the current Environment

.PARAMETER EnvKey
    The environment to get the stack for.  Optional.
#>
function PXS-GetStack {
    PXS-ValidateDirectory

    return PXS-GetCFNStackWithRetry (PX-GetEnvironmentConfig).EnvironmentStackName
}

function PXS-GetGlobalStack {
    PXS-ValidateDirectory

    return PXS-GetCFNStackWithRetry (PX-GetEnvironmentConfig).GlobalStackName
}

function PXS-SetupDevEnv {
    PXS-ValidateDirectory

    PX-SetEnvironmentConfig -AutoSelectBranch
    PXS-InstallFrontendDependencies
    PXS-InstallCDNDependencies
    PX-ConfigureApplicationPropertyFiles

    try {
        PX-ConfigureDotEnv
    }
    catch {
        Write-Host -ForegroundColor Yellow "Failed to configure .DotEnv - this will configure automatically after you run PX-DeployEnvironment"
    }
}

function PXS-ValidateDirectory {
    $currentPath = (Get-Location).Path
    $solutionRootPath = (Resolve-Path $PX_SOLUTION_DIR).Path
    if ( !$currentPath.StartsWith( $solutionRootPath, [System.StringComparison]::OrdinalIgnoreCase ) ) {
        Write-Host `
            -ForegroundColor Red `
            "Error!!!!!`nProject: $($PX_AWS_TAGS.Function).`nYou are in: $currentPath, but script root is $solutionRootPath.`n"

        throw "PXS-ValidateDirectory Failed!"
    }
}

function PXS-GetSubdirectoryNames {
    param (
        [Parameter(Mandatory=$true)]
        [string]$DirectoryPath
    )
    PXS-ValidateDirectory

    # Check if the directory exists
    if (Test-Path $DirectoryPath) {
        # Get the list of subdirectories
        $subdirectoryNames = Get-ChildItem -Path $DirectoryPath -Directory | Select-Object -ExpandProperty Name
        return $subdirectoryNames
    } else {
        return @() # Return an empty array if the directory does not exist
    }
}
