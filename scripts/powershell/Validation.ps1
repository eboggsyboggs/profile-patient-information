. "$PSScriptRoot/Constants.ps1"


<#
.DESCRIPTION
    Validates source code files before they are compiled
#>
function PXS-ValidateSourceCode {
    PXS-ValidateDirectory

    # Validate dockerfiles get all of their FROM statements from artifactory
    $dockerFiles = gci -Path $PX_SOLUTION_DIR -Recurse -Include dockerfile | where { $_.FullName -notmatch "node_modules" }
    foreach($dockerFile in $dockerFiles) {
        $fromLines = Get-Content $dockerFile | where-object { $_.StartsWith("FROM ") };
        foreach ($fromLine in $fromLines) {
            $tokens = $fromLine.Split(' ');
            $source = $tokens[1];

            if (!($source -match "docker(-prod)?\.artifactory\.aws\.athenahealth\.com")) {
                throw "$($dockerFile): $source is not sourced from Artifactory!"
            }
        }
    }
}

<#
.DESCRIPTION
    Validates the CDN Code
#>
function PXS-ValidateCodeCDN {
    PXS-ValidateDirectory

    Push-Location $PX_CDN_DIR
    try {
        PXS-RunTool pnpm test
    }
    finally {
        Pop-Location
    }
}

<#
.DESCRIPTION
    Validates the Frontend Code
#>
function PXS-ValidateFrontEnd {
    PXS-ValidateDirectory

    Push-Location $PX_FRONTEND_DIR
    try {
        PXS-RunTool pnpm test
    }
    finally {
        Pop-Location
    }
}
