# first run Install-Module -Name Pester
# then run tests using the "Run Tests" link added by VSCode above the Describe statements below
# or run all tests by right-clicking on the file in the side bar and choosing Run or Debug Pester Tests
BeforeDiscovery {
  . "$PSScriptRoot/EnvironmentConfig.ps1"
  . "$PSScriptRoot/EnvironmentDeployment.ps1"
  . "$PSScriptRoot/ServiceDeployment.ps1"

  $utcNow = (Get-Date).ToUniversalTime()

  $testCases = @(
    @{
      UtcNow = $utcNow;
      TestName = "Only known global exists, delete none";
      Stacks= @(
          @{
            StackId = 1;
            StackName = "$PX_GLOBALSTACKNAME_BASE";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
            );
          }
          );
      StackIdsToDelete = @();
    },
    @{
      UtcNow = $utcNow;
      TestName = "Known global with expired DeleteAfter tag is not deleted";
      Stacks= @(
          @{
            StackId = 1;
            StackName = "$PX_GLOBALSTACKNAME_BASE";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"},
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-3).ToString($deleteAfterTimestampFormat)}
            );
          }
          );
      StackIdsToDelete = @();
    },
    @{
      UtcNow = $utcNow;
      TestName = "Multiple dev global exist, only one gets deleted";
      Stacks= @(
          @{
            StackId = 1;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"},
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-1).ToString($deleteAfterTimestampFormat)}
            );
          },
          @{
            StackId = 2;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev2";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"},
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(1).ToString($deleteAfterTimestampFormat)}
            );
          }
          );
      StackIdsToDelete = @(1);
    },
    @{
      UtcNow = $utcNow;
      TestName = "Known and dev global exist, dev should be deleted";
      Stacks= @(
          @{
            StackId = 1;
            StackName = "$PX_GLOBALSTACKNAME_BASE";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
            );
          },
          @{
            StackId = 2;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"},
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-1).ToString($deleteAfterTimestampFormat)}
            );
          }
          );
      StackIdsToDelete = @(2);
    },
    @{
      UtcNow = $utcNow;
      TestName = "Dev global exists but is for another service, delete none";
      Stacks= @(
          @{
            StackId = 1;
            StackName = "$PX_GLOBALSTACKNAME_BASE";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
            );
          },
          @{
            StackId = 2;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="notmyrepo"}
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-3).ToString($deleteAfterTimestampFormat)}
            );
          }
          );
      StackIdsToDelete = @();
    },
    @{
      UtcNow = $utcNow;
      TestName = "Dev global exists but is a child stack, delete none";
      Stacks= @(
          @{
            StackId = 1;
            StackName = "$PX_GLOBALSTACKNAME_BASE";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
            );
          },
          @{
            StackId = 2;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-3).ToString($deleteAfterTimestampFormat)}
            );
            ParentId = 3;
          }
          );
      StackIdsToDelete = @();
    },
    @{
      UtcNow = $utcNow;
      TestName = "Dev global exists but is not expired yet, delete none";
      Stacks= @(
          @{
            StackId = 1;
            StackName = "$PX_GLOBALSTACKNAME_BASE";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
            );
          },
          @{
            StackId = 2;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(1).ToString($deleteAfterTimestampFormat)}
            );
          }
          );
      StackIdsToDelete = @();
    },
    @{
      UtcNow = $utcNow;
      TestName = "Many globals exist, mutiple get deleted";
      Stacks= @(
          @{
            StackId = 1;
            StackName = "$PX_GLOBALSTACKNAME_BASE";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
            );
          },
          @{
            StackId = 2;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev2";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-1).ToString($deleteAfterTimestampFormat)}
            );
          },
          @{
            StackId = 3;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev3";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(1).ToString($deleteAfterTimestampFormat)}
            );
          },
          @{
            StackId = 4;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev4";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-3).ToString($deleteAfterTimestampFormat)}
            );
          },
          @{
            StackId = 5;
            StackName = "$PX_GLOBALSTACKNAME_BASE-dev5";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$PX_REPO_ABBR"}
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-7).ToString($deleteAfterTimestampFormat)}
            );
          },
          @{
            StackId = 101;
            StackName = "notmyrepo-global";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="notmyrepo"}
            );
          },
          @{
            StackId = 102;
            StackName = "notmyrepo-global-dev2";
            Tags=@(
              @{Key="athenahealth:repoabbr"; Value="$notmyrepo"}
              @{Key="DeleteAfter"; Value=$utcNow.AddDays(-7).ToString($deleteAfterTimestampFormat)}
            );
          }
          );
      StackIdsToDelete = @(2,4,5);
    }
  );

  foreach ($test in $testCases) {
    $ids = @($test.Stacks | Select-Object -ExpandProperty StackId)
    $uniqueIds = @($ids | Select-Object -unique)
    if ($ids.Count -ne $uniqueIds.Count ) {
      throw "Test '$($test.TestName)' does not have unique stack ids"
    }

    $names = @($test.Stacks | Select-Object -ExpandProperty StackName)
    $uniqueNames = @($names | Select-Object -unique)
    if ($names.Count -ne $uniqueNames.Count ) {
      throw "Test '$($test.TestName)' does not have unique stack ids"
    }
  }
}

BeforeAll {
  . "$PSScriptRoot/AthenaUtils.ps1"
  . "$PSScriptRoot/AWSHelpers.ps1"
  . "$PSScriptRoot/EnvironmentConfig.ps1"
  . "$PSScriptRoot/ServiceDeployment.ps1"
}

Describe 'PXS-GetGlobalDevStacksToDelete' {
  Context 'NonProdGlobalCleanup' -ForEach $testCases {
      It "<testname>" {
          $toDelete = PXS-GetGlobalDevStacksToDelete -AllStacks $stacks -UtcNow $utcNow
          $idsToDelete = @($toDelete | Select-Object -ExpandProperty StackId)
          foreach ($stackId in $StackIdsToDelete) {
            $stackId | Should -BeIn $idsToDelete
          }
          $toDelete.Count | Should -Be $StackIdsToDelete.Count
      }
  }
}