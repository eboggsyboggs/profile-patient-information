@Library('px-shared-library') _

def mainBranches = ['master', 'develop'];

def seedConfig = [
    baseFolderName: '/FE PPD Workflows',
    customTokens: [
        // TestTokenExample: "This string will replace instances of the token {TestTokenExample}",
    ]
]

pipeline {
    agent {
        ecs {
            inheritFrom 'shared-efs-spot'
        }
    }

    options {
        ansiColor('xterm')
    }

    triggers {
        pollSCM(mainBranches.contains(env.BRANCH_NAME) ? 'H/15 * * * *' : '')
    }

    parameters {
        string(name: 'NameFilter', defaultValue: '', description: 'Filters the pipelines to process based on filename.')
        booleanParam(name: 'DebugLogging', defaultValue: false, description: 'When true, will output additional logs for troubleshooting issues.')
        booleanParam(
            name: 'IsTestBranch',
            // Treat all non-master/develop branches as test pipelines
            defaultValue: mainBranches.contains(env.BRANCH_NAME) ? false : true,
            description: """When true, creates pipelines in test pipeline folders to avoid interfering with in-use pipelines.
                Use caution changing this parameter - overwriting live pipelines with dev code could impact other work.
                The NameFilter param can be used in conjunction with this to limit impact."""
        )
    }

    stages {
        stage('Process DSL Scripts') {
            steps {
                script {
                    seedUtils.generatePipelinesFromDSL(seedConfig)
                }
            }
        }
    }
}
