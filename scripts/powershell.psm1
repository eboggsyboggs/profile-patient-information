$ErrorActionPreference = "Stop"

# If a module of ours fails to load in Jenkins because of a missing dependency in the docker image, and the module
# is not actually needed for Jenkins build, a short-term fix is to add it to the collection below. This will allow
# the script to continue after the failure to load. However, you should get the dependency added to the docker image
# ASAP to keep things clean, then you can remove it from the collection. The docker image is controlled by the
# px-dockerbuilder repo.
$optionalModules = @()

foreach ($ps1 in @( Get-ChildItem -Path $PSScriptRoot\powershell\*.ps1 )) {
    if ($ps1.FullName -Like '*.Tests.ps1') {
        continue
    }
	try {
		. $ps1.FullName
	} catch {
		if ($optionalModules.Contains($ps1.BaseName)) {
			if (!$env:JENKINS_HOME) {
				# Only report this if NOT in Jenkins; it bloats the log and misleads people
				Write-Host "Warning: Loading optional script $($ps1.Name) failed with: $_" -ForegroundColor Yellow
			}
		}
		else {
			throw "Loading required script $($ps1.Name) failed with: $_"
		}
	}
}

# Make sure functions have the validation enabled
$validationFunctionName = "PXS-ValidateDirectory"
$commandsNeedingValidation = Get-Command -Type Function `
| where { $_.Name.StartsWith("PXS-") -or $_.Name.StartsWith("PX-") } `
| where { $_.Name -ne $validationFunctionName } `
| where { !$_.Definition.Contains($validationFunctionName) }

foreach ($comm in $commandsNeedingValidation) {
    Write-Host  -ForegroundColor Red "$($comm.Name) is missing call to $validationFunctionName!"
}

if ($commandsNeedingValidation.Length -gt 0) {
    throw "Please resolve validation calls!"
}
function PXS-GetDependentFileHashes {
    PXS-ValidateDirectory
    $hashes = @{}
    foreach ($ps1 in @( Get-ChildItem -Path $PSScriptRoot\powershell\*.ps1 )) {
        $hashes[$ps1.Name] = (Get-FileHash $ps1).Hash
    }

    $hashes["powershell.psm1"] = (Get-FileHash $PSScriptRoot/powershell.psm1).Hash
    return $hashes
}

$IMPORT_HASHES = PXS-GetDependentFileHashes
function global:prompt {
    $branchName = PXS-GetAutoBranch

    $currentHashes = PXS-GetDependentFileHashes
    $hashMismatches = @()
    foreach ($file in $IMPORT_HASHES.Keys) {
        if ($IMPORT_HASHES[$file] -ne $currentHashes[$file]) {
            $hashMismatches = $hashMismatches + @($file)
        }
    }

    if ($hashMismatches.Count -ne 0) {
        Write-Host -Object "$PX_REPO_ABBR`:HASH MISMATCH ($($hashMismatches | Join-String -Separator ","))!!! Run: import-module -force ./scripts/powershell.psm1:" -NoNewline -ForegroundColor Red
    }
    else {
        $branchParts = $branchName -split "/"
        if ($branchParts.Length -gt 1) {  # for example, feature/ISSUE-NUM
            $branchName = $branchParts[1].Split("-") | Select -First 2 | Join-String -separator "-"
        }
        if ($branchName.Length -gt 13) {
            $branchName = $branchName.Substring(0, 14);
        }
        Write-Host -Object "$PX_REPO_ABBR`:$($branchName):" -NoNewline -ForegroundColor Green
    }
    Write-Host -Object "$((Get-Location).Path)" -NoNewline
    return "> "
}

Export-ModuleMember -Function 'PXS-*'
Export-ModuleMember -Function 'PX-*'
