#############################
# BEGIN Team Specific Values
#############################

$PX_REPO_ABBR = "ppd";
$PX_BITBUCKET_REPO = "fe-ppd-workflows";

$PX_FRIENDLY_NAME = "FE PDD Workflow";

$PX_AWS_TAGS = @{
    Function = "FE PDD Workflow";
    Product  = "Patient Experience";
    Zone     = "Consumer Health";
    # Note team is used for AWS Tagging (Costs) & Also xMatters routing (Alerts).
    Team     = "CHA";
    Repo     = $PX_REPO_ABBR;
}

# Right-click on teams channel > Get EMail Address
$PX_TEAMS_EMAILS = @{
    # https://teams.microsoft.com/l/channel/19%3A75786e9f921d4837982f43976c236adc%40thread.tacv2/Frontend%20Foundations?groupId=ec03cfce-f67d-4204-a316-8663cc6fa429&tenantId=
    Prod    = "03850ae5.groups.athenahealth.com@amer.teams.ms";
    NonProd = "5fa66987.groups.athenahealth.com@amer.teams.ms";
}

$PX_ENVIRONMENTSTACK_BASE = "$PX_REPO_ABBR-";
$PX_GLOBALSTACKNAME_BASE = "$PX_REPO_ABBR-global";

$PX_AWS_ACCOUNTS = @{
    nonprod = @{
        Id    = "054212416666";
        Alias = "athn-consumerhealth-nonprod";
        RootDomain= "ch.px.nonprod.athenahealth.com";
    };
    prod    = @{
        Id    = "224036907731";
        Alias = "athn-consumerhealth-prod";
        RootDomain = "ch.px.athenahealth.com";
    };
}

$PX_LAUNCHDARKLY_SDK_PROJECT_KEY = "cicd"
$PX_LAUNCHDARKLY_NONPROD_ENV_KEY = "test"
$PX_LAUNCHDARKLY_PROD_ENV_KEY = "production"

#############################
# END Team Specific Values
#############################

$PX_SOLUTION_DIR = "$PSScriptRoot/../.."

$PX_DOC_DIR = "$PX_SOLUTION_DIR/docs"
$PX_CDN_DIR = "$PX_SOLUTION_DIR/cdn"
$PX_CLOUDDOTENV_PATH = "$PX_FRONTEND_DIR/.cloud.env"
$PX_LOCALDOTENV_PATH = "$PX_FRONTEND_DIR/.local.env"
$PX_CLOUDFORMATION_DIR = "$PX_SOLUTION_DIR/scripts/cloudformation"
$PX_FRONTEND_DIR = "$PX_SOLUTION_DIR"
$PX_APP_DIR = "$PX_SOLUTION_DIR/apps"
$PX_LOG_ROUTER_DOCKER_DIR = "$PX_SOLUTION_DIR/scripts/log_router"

function PXS-PrettyPrintConstants {
    PXS-ValidateDirectory

    Write-Host "Constants:" -ForegroundColor Blue
    @{
        "Repo Abbreviation"           = $PX_REPO_ABBR;
        "Environment Stack Base Name" = $PX_ENVIRONMENTSTACK_BASE;
        "Global Stack Base Name"      = $PX_GLOBALSTACKNAME_BASE;
        "Solution Directory"          = $PX_SOLUTION_DIR;
        "CDN Directory"               = $PX_CDN_DIR;
        "cloud.env path"              = $PX_CLOUDDOTENV_PATH;
        "CloudFormation Directory"    = $PX_CLOUDFORMATION_DIR;
        "Frontend Directory"          = $PX_FRONTEND_DIR;
        "Apps Directory"              = $PX_APP_DIR;
    } | Format-Table | Out-String | Write-Host -ForegroundColor Blue

    Write-Host "Stack Tags:" -ForegroundColor DarkMagenta
    $PX_AWS_TAGS | Format-Table | Out-String | Write-Host -ForegroundColor DarkMagenta

    Write-Host "AWS Accounts:`n" -ForegroundColor DarkGreen
    $PX_AWS_ACCOUNTS.GetEnumerator() | foreach {
        Write-Host $_.Key -ForegroundColor DarkGreen
        $_.Value | Format-Table | Out-String | Write-Host -ForegroundColor DarkGreen
    }
}
