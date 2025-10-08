# run in powershell like:
#> . ./scripts/powershell/InstallAWSDependencies.ps1
#> InstallAWSDependencies

function InstallAWSDependencies {

    # Install AWS.Tools installer -- enter 'Y' at the 'Untrusted repository' prompt
    Install-Module -Name AWS.Tools.Installer -Force
    # Install project AWS.Tools modules -- enter 'Y' at the 'Confirm' prompt
    Install-AWSToolsModule `
        AWS.Tools.ApiGatewayV2,`
        AWS.Tools.AppSync,`
        AWS.Tools.CertificateManager,`
        AWS.Tools.CloudFormation,`
        AWS.Tools.CloudFront,`
        AWS.Tools.CloudWatch,`
        AWS.Tools.CloudWatchLogs,`
        AWS.Tools.EC2,`
        AWS.Tools.ECR,`
        AWS.Tools.ECS,`
        AWS.Tools.IdentityManagement,`
        AWS.Tools.KeyManagementService,`
        AWS.Tools.Lambda,`
        AWS.Tools.Route53,`
        AWS.Tools.S3,`
        AWS.Tools.SecurityToken,`
        AWS.Tools.SecretsManager,`
        AWS.Tools.SimpleSystemsManagement
}
