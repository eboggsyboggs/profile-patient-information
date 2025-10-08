# first run Install-Module -Name Pester
# then run tests using the "Run Tests" link added by VSCode above the first Describe statement below
BeforeDiscovery {
  . "$PSScriptRoot/EnvironmentConfig.ps1"
  . "$PSScriptRoot/EnvironmentDeployment.ps1"

  $utcNow = (Get-Date).ToUniversalTime()

  $testCases = @(
    @{
      UtcNow = $utcNow;
      TestName = "Only one stack, delete none";
      EnvironmentType=[EnvironmentType]::Production;
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="UPDATE_COMPLETE";
            Tags=@(@{Key="DeleteAfter"; Value=$utcNow.AddDays(1).ToString($deleteAfterTimestampFormat)});
            LastUpdatedTime=$utcNow.AddDays(-100);
          }
          );
      NumToKeep = 1;
      StackIdsToDelete = @();
    },
    @{
      UtcNow = $utcNow;
      TestName = "two stacks, keep one";
      EnvironmentType=[EnvironmentType]::Production;
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="UPDATE_COMPLETE";
            LastUpdatedTime=$utcNow.AddDays(-100);
          },
          @{
            StackId = 2;
            StackStatus="UPDATE_COMPLETE";
            LastUpdatedTime=$utcNow.AddDays(-10);
          }
          );
      NumToKeep = 1;
      StackIdsToDelete = @(1);
    },
    @{
      UtcNow = $utcNow;
      TestName = "One expired stack gets deleted";
      EnvironmentType=[EnvironmentType]::Development;
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="UPDATE_COMPLETE";
            Tags=@{Key="DeleteAfter"; Value=$utcNow.AddDays(-1).ToString($deleteAfterTimestampFormat)};
            LastUpdatedTime=$utcNow.AddDays(-1);
          }
          );
      NumToKeep = 1;
      StackIdsToDelete = @(1);
    },
    @{
      UtcNow = $utcNow;
      TestName = "Multiple prod DELETE_FAILED";
      EnvironmentType=[EnvironmentType]::Production;
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="DELETE_FAILED";
            LastUpdatedTime=$utcNow;
          },
          @{
            StackId = 2;
            StackStatus="DELETE_FAILED";
            LastUpdatedTime=$utcNow;
          }
          );
      NumToKeep = 1;
      StackIdsToDelete = @(1,2);
    },
    @{
      UtcNow = $utcNow;
      TestName = "Multiple nonprod DELETE_FAILED";
      EnvironmentType=[EnvironmentType]::Development;
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="DELETE_FAILED";
            Tags=@(@{Key="DeleteAfter"; Value=$utcNow.AddDays(1).ToString($deleteAfterTimestampFormat)});
            LastUpdatedTime=$utcNow;
          },
          @{
            StackId = 2;
            StackStatus="DELETE_FAILED";
            Tags=@(@{Key="DeleteAfter"; Value=$utcNow.AddDays(1).ToString($deleteAfterTimestampFormat)});
            LastUpdatedTime=$utcNow;
          }
          );
      NumToKeep = 1;
      StackIdsToDelete = @(1,2);
    },
    @{
      UtcNow = $utcNow;
      TestName = "Should not delete UPDATE_ROLLBACK_COMPLETE updated today";
      EnvironmentType=[EnvironmentType]::Production
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="UPDATE_ROLLBACK_COMPLETE";
            LastUpdatedTime=$utcNow;
          }
      );
      NumToKeep = 0;
      StackIdsToDelete = @();
    },
    @{
      UtcNow = $utcNow;
      TestName = "Should delete development UPDATE_ROLLBACK_COMPLETE updated three days ago";
      EnvironmentType=[EnvironmentType]::Development
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="UPDATE_ROLLBACK_COMPLETE";
            Tags=@(@{Key="DeleteAfter"; Value=$utcNow.AddDays(-3).ToString($deleteAfterTimestampFormat)});
            LastUpdatedTime=$utcNow.AddDays(-3);
          }
      );
      NumToKeep = 0;
      StackIdsToDelete = @(1);
    },
    @{
      UtcNow = $utcNow;
      TestName = "Most recent stack deloyment failed today, keep last two successful plus failed stack";
      EnvironmentType=[EnvironmentType]::Production;
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="UPDATE_COMPLETE";
            LastUpdatedTime=$utcNow.AddDays(-100);
          },
          @{
            StackId = 2;
            StackStatus="UPDATE_COMPLETE";
            LastUpdatedTime=$utcNow.AddDays(-10);
          },
          @{
            StackId = 3;
            StackStatus="UPDATE_ROLLBACK_COMPLETE";
            LastUpdatedTime=$utcNow;
          }
          );
      NumToKeep = 2;
      StackIdsToDelete = @();
    },
    @{
      UtcNow = $utcNow;
      TestName = "Oldest stack deloyment failed, keep last two successful and delete failed";
      EnvironmentType=[EnvironmentType]::Production;
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="UPDATE_ROLLBACK_COMPLETE";
            LastUpdatedTime=$utcNow.AddDays(-10);
          },
          @{
            StackId = 2;
            StackStatus="UPDATE_COMPLETE";
            LastUpdatedTime=$utcNow.AddDays(-5);
          },
          @{
            StackId = 3;
            StackStatus="UPDATE_COMPLETE";
            LastUpdatedTime=$utcNow;
          }
          );
      NumToKeep = 2;
      StackIdsToDelete = @(1);
    },
    @{
      UtcNow = $utcNow;
      TestName = "Failed stack is more than two days old, but the only stack, it should not be deleted ";
      EnvironmentType=[EnvironmentType]::Production;
      Stacks= @(
          @{
            StackId = 1;
            StackStatus="UPDATE_ROLLBACK_COMPLETE";
            LastUpdatedTime=$utcNow.AddDays(-10);
          }
          );
      NumToKeep = 2;
      StackIdsToDelete = @();
    }
  );

  foreach ($test in $testCases) {
    $ids = @($test.Stacks | Select-Object -ExpandProperty StackId)
    $uniqueIds = @($ids | Select-Object -unique)

    if ($ids.Count -ne $uniqueIds.Count ) {
      throw "Test '$($test.TestName)' does not have unique stack ids"
    }
    if ($test.EnvironmentType -eq [EnvironmentType]::Development) {
      foreach ($stack in $test.Stacks) {
        if (@($stack.Tags | Where-Object { $_.Key -eq "DeleteAfter" }).Count -eq 0) {
          throw "Development stack '$($stack.StackId)' in '$($test.TestName)' does not have a DeleteAfter tag"
        }
      }
    }
  }
}

BeforeAll {
  . "$PSScriptRoot/AthenaUtils.ps1"
  . "$PSScriptRoot/AWSHelpers.ps1"
  . "$PSScriptRoot/EnvironmentConfig.ps1"
  . "$PSScriptRoot/EnvironmentDeployment.ps1"
}

Describe 'PXS-GetStacksToDelete' {
  Context '<environmenttype>' -ForEach $testCases {
      It "<testname>" {
          $toDelete = PXS-GetStacksToDelete -EnvironmentType $environmentType -allStacks $stacks -numStacksToKeep $numToKeep -UtcNow $utcNow
          $idsToDelete = @($toDelete | Select-Object -ExpandProperty StackId)
          foreach ($stackId in $StackIdsToDelete) {
            $stackId | Should -BeIn $idsToDelete
          }
          $toDelete.Count | Should -Be $StackIdsToDelete.Count
      }
  }
}