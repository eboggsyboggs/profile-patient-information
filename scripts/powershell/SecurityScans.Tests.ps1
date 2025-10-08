# first run Install-Module -Name Pester
# then run tests using the "Run Tests" link added by VSCode above the first Describe statement below
# or run all tests by right-clicking on the file in the side bar and choosing Run or Debug Pester Tests

BeforeAll {
  . "$PSScriptRoot/AthenaUtils.ps1"
  . "$PSScriptRoot/SecurityScans.ps1"
}

Describe 'UpdatePreRequestScriptOktaToken' {
    Context "A script has the right injection variable" {
        It "should be updated with new value" {
            $inputScript = @(
                'function example() {',
                '    const test = "this";',
                '    var injectedOktaToken = "placeholder";',
                '    return injectedOktaToken;',
                '}'
            ) -join "`n"
            $expectedScript = @(
                'function example() {',
                '    const test = "this";',
                '    var injectedOktaToken = "TEST_TOKEN";',
                '    return injectedOktaToken;',
                '}'
            ) -join "`n"
            $inputModel = New-Object PSObject -Property @{
                PreRequestScriptSetting = @{
                    Content = $inputScript
                }
            }

            $resultModel = UpdatePreRequestScriptOktaToken `
                -ScanProfileModel $inputModel `
                -OktaToken "TEST_TOKEN"

            $resultModel.PreRequestScriptSetting.Content | Should -Be $expectedScript
        }
    }

    Context "A script without the right injection variable" {
        It "has no change" {
            $inputScript = @(
                'function example() {',
                '    const test = "this";',
                '    var anUnrelatedVar = "placeholder";',
                '    return anUnrelatedVar;',
                '}'
            ) -join "`n"
            $inputModel = New-Object PSObject -Property @{
                PreRequestScriptSetting = @{
                    Content = $inputScript
                }
            }

            $resultModel = UpdatePreRequestScriptOktaToken `
                -ScanProfileModel $inputModel `
                -OktaToken "TEST_TOKEN"

            $resultModel.PreRequestScriptSetting.Content | Should -Be $inputScript
        }
    }
}

Describe 'UpdatePreRequestScriptAppSyncApiKey' {
    Context "A script that already sets the header" {
        It "should have the header value updated" {
            $inputScript = @(
                'function example() {',
                '    return "someValue";',
                '}',
                'request.headers["x-api-key"] = "a-starting-value";'
            ) -join "`n"
            $expectedScript = @(
                'function example() {',
                '    return "someValue";',
                '}',
                'request.headers["x-api-key"] = "the-new-value";'
            ) -join "`n"
            $inputModel = New-Object PSObject -Property @{
                PreRequestScriptSetting = @{
                    Content = $inputScript
                }
            }

            $resultModel = UpdatePreRequestScriptAppSyncApiKey `
                -ScanProfileModel $inputModel `
                -AppSyncApiKey "the-new-value"

            $resultModel.PreRequestScriptSetting.Content | Should -Be $expectedScript
        }
    }

    Context "A script that doesn't already sets the header" {
        It "should have the header value and comment added" {
            $inputScript = @(
                'function example() {',
                '    return "someValue";',
                '}'
            ) -join "`n"
            $expectedScript = @(
                'function example() {',
                '    return "someValue";',
                '}',
                '// x-api-key will be dynamically updated via API by the DastScan pipeline'
                'request.headers["x-api-key"] = "the-new-value";'
            ) -join "`n"
            $inputModel = New-Object PSObject -Property @{
                PreRequestScriptSetting = @{
                    Content = $inputScript
                }
            }

            $resultModel = UpdatePreRequestScriptAppSyncApiKey `
                -ScanProfileModel $inputModel `
                -AppSyncApiKey "the-new-value"

            $resultModel.PreRequestScriptSetting.Content | Should -Be $expectedScript
        }
    }
}

Describe 'UpdateInvictiScanProfileImportedFile' {
    Context "A model missing all the properties" {
        It "should have the properties created" {
            $inputModel = New-Object PSObject -Property @{
                UnrelatedProperty = "someValue"
            }
            $inputContent = "ThisIsSomeContent"
            $inputFileName = "$PX_REPO_ABBR-api-schema.json"
            $inputFileType = "GraphQl"

            $resultModel = UpdateInvictiScanProfileImportedFile `
                -ScanProfileModel $inputModel `
                -Content $inputContent `
                -FileName $inputFileName `
                -FileType $inputFileType

            $resultModel.ImportedFiles[0].FileName | Should -Be $inputFileName
            $resultModel.ImportedFiles[0].ImporterType | Should -Be $inputFileType
            [System.Text.Encoding]::UTF8.GetString(
                [System.Convert]::FromBase64String(
                    $resultModel.ImportedFiles[0].Content
                )
            ) | Should -Be $inputContent
        }
    }

    Context "A model with an empty ImportedFiles" {
        It "should have the file added" {
            $inputModel = New-Object PSObject -Property @{
                ImportedFiles = @()
            }
            $inputContent = "ThisIsSomeContent"
            $inputFileName = "$PX_REPO_ABBR-api-schema.json"
            $inputFileType = "GraphQl"

            $resultModel = UpdateInvictiScanProfileImportedFile `
                -ScanProfileModel $inputModel `
                -Content $inputContent `
                -FileName $inputFileName `
                -FileType $inputFileType

            $resultModel.ImportedFiles[0].FileName | Should -Be $inputFileName
            $resultModel.ImportedFiles[0].ImporterType | Should -Be $inputFileType
            [System.Text.Encoding]::UTF8.GetString(
                [System.Convert]::FromBase64String(
                    $resultModel.ImportedFiles[0].Content
                )
            ) | Should -Be $inputContent
        }
    }

    Context "A model with an unrelated file and no expected file" {
        It "should keep the existing file and have the new file added" {
            $otherEncodedContent = "ABCDEFG"
            $otherFileName = "some-other-file.json"
            $otherFileType = "AnExample"
            $inputModel = New-Object PSObject -Property @{
                ImportedFiles = @(
                    New-Object PSObject -Property @{
                        Content = $otherEncodedContent;
                        FileName = $otherFileName;
                        ImporterType = $otherFileType;
                    }
                )
            }
            $inputContent = "ThisIsSomeContent"
            $inputFileName = "$PX_REPO_ABBR-api-schema.json"
            $inputFileType = "GraphQl"

            $resultModel = UpdateInvictiScanProfileImportedFile `
                -ScanProfileModel $inputModel `
                -Content $inputContent `
                -FileName $inputFileName `
                -FileType $inputFileType

            $resultModel.ImportedFiles[0].FileName | Should -Be $otherFileName
            $resultModel.ImportedFiles[0].ImporterType | Should -Be $otherFileType
            $resultModel.ImportedFiles[0].Content | Should -Be $otherEncodedContent

            $resultModel.ImportedFiles[1].FileName | Should -Be $inputFileName
            $resultModel.ImportedFiles[1].ImporterType | Should -Be $inputFileType
            [System.Text.Encoding]::UTF8.GetString(
                [System.Convert]::FromBase64String(
                    $resultModel.ImportedFiles[1].Content
                )
            ) | Should -Be $inputContent
        }
    }

    Context "A model with an unrelated file and the expected file" {
        It "should keep the existing file and have the new file updated" {
            $inputFileName = "$PX_REPO_ABBR-api-schema.json"
            $inputFileType = "GraphQl"
            $otherEncodedContent = "ABCDEFG"
            $otherFileName = "some-other-file.json"
            $otherFileType = "AnExample"
            $inputModel = New-Object PSObject -Property @{
                ImportedFiles = @(
                    (New-Object PSObject -Property @{
                        Content = "OLDCONTENT";
                        FileName = $inputFileName;
                        ImporterType = $inputFileType;
                    }),
                    (New-Object PSObject -Property @{
                        Content = $otherEncodedContent;
                        FileName = $otherFileName;
                        ImporterType = $otherFileType;
                    })
                )
            }

            $inputContent = "NewContentToUse"
            $resultModel = UpdateInvictiScanProfileImportedFile `
                -ScanProfileModel $inputModel `
                -Content $inputContent `
                -FileName $inputFileName `
                -FileType $inputFileType

            $resultModel.ImportedFiles[0].FileName | Should -Be $inputFileName
            $resultModel.ImportedFiles[0].ImporterType | Should -Be $inputFileType
            [System.Text.Encoding]::UTF8.GetString(
                [System.Convert]::FromBase64String(
                    $resultModel.ImportedFiles[0].Content
                )
            ) | Should -Be $inputContent

            $resultModel.ImportedFiles[1].FileName | Should -Be $otherFileName
            $resultModel.ImportedFiles[1].ImporterType | Should -Be $otherFileType
            $resultModel.ImportedFiles[1].Content | Should -Be $otherEncodedContent
        }
    }
}
