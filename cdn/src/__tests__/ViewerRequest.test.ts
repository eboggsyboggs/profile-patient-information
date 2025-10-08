import { Context, Callback, CloudFrontRequestResult, CloudFrontRequest, CloudFrontResponseResult } from 'aws-lambda';
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const ssm = new SSMClient({ apiVersion: '2014-11-06', region: "us-east-1" });
const ssmKey = "/px/pxref/nonprod/launchdarkly.client.secret";

// Dummy Context Object
let context: Context = {
  callbackWaitsForEmptyEventLoop: false,
  functionName: 'functionName',
  functionVersion: 'test',
  invokedFunctionArn: 'arn',
  memoryLimitInMB: '-1',
  awsRequestId: 'reqid',
  logGroupName: '',
  logStreamName: '',
  getRemainingTimeInMillis: () => 1,
  done: () => {
    fail('context.done() not expected to be invoked.');
  },
  fail: () => {
    fail('context.fail() not expected to be invoked.');
  },
  succeed: () => {
    fail('context.succeed() not expected to be invoked.');
  },
};

async function getLDSdkKey() : Promise<string> {
  console.log('Get SSM Key: ' + ssmKey);
  const command = new GetParameterCommand({ Name: ssmKey, WithDecryption: true });
  const response = await ssm.send(command);
  console.log("returning sdk key " + response.Parameter!.Value!)
  return response.Parameter!.Value!;
}

beforeAll(async (done) => {
  process.env.LAUNCHDARKLY_SDK_KEY =  await getLDSdkKey();
  done();
});

beforeEach(() => {
  jest.resetModules();
});

afterEach(() => {
  const viewerRequest = require('../ViewerRequest');
  viewerRequest.GetLaunchDarklyClient()?.close();
});

const callback: Callback<CloudFrontRequestResult> = () => {
  fail('Callback not expected to be invoked.');
};

test('No user cookie present, Redirect with user cookie', async () => {
  const viewerRequest = require('../ViewerRequest');
  let result: CloudFrontResponseResult = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'this-flag-does-not-exist.px.athena.io' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/content/vector.svg',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponseResult;
  expect(result?.status).toBe('302');
  expect(result?.headers?.location[0].value).toBe('/content/vector.svg');
  expect(result?.headers?.['strict-transport-security'][0].value).toBe('max-age=300; includeSubdomains; preload');
});

test('No user cookie present, Redirect with user cookie, Preserve query string', async () => {
  const viewerRequest = require('../ViewerRequest');
  const result: CloudFrontResponseResult = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'this-flag-does-not-exist.px.athena.io' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: 'v=1',
              uri: '/content/vector.svg',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponseResult;
  expect(result?.status).toBe('302');
  expect(result?.headers?.location[0].value).toBe('/content/vector.svg?v=1');
});

test('Unknown user cookie present, Redirect with user cookie', async () => {
  const viewerRequest = require('../ViewerRequest');
  let result: CloudFrontResponseResult = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'this-flag-does-not-exist.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-some-other-cookie=is-set' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/content/vector.svg',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponseResult;
  expect(result?.status).toBe('302');
  expect(result?.headers?.location[0].value).toBe('/content/vector.svg');
});

test('Unknown user cookie present, Redirect with user cookie, Preserve query string', async () => {
  const viewerRequest = require('../ViewerRequest');
  const result: CloudFrontResponseResult = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'this-flag-does-not-exist.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-some-other-cookie=is-set' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: 'v=1',
              uri: '/content/vector.svg',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponseResult;
  expect(result?.status).toBe('302');
  expect(result?.headers?.location[0].value).toBe('/content/vector.svg?v=1');
});

test('User Cookie Present, Flag Present, Returns Variation from LaunchDarkly.', async () => {
  const viewerRequest = require('../ViewerRequest');
  let result: CloudFrontRequest = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'test-integration-flag.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-athena-px-ldu=00000000-1ced-1ced-bebe-000011112222' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/content/vector.svg',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontRequest;
  expect(result!.uri).toBe('/test-integration-flag-var1/content/vector.svg');
});

test('User Cookie Present, Flag Not Present, Uses Host Name', async () => {
  const viewerRequest = require('../ViewerRequest');
  let result: CloudFrontRequest = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'this-flag-does-not-exist.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-athena-px-ldu=00000000-1ced-1ced-bebe-000011112222' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/content/vector.svg',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontRequest;
  expect(result.uri).toBe('/this-flag-does-not-exist/content/vector.svg');
});

test('Launch Darkly Not Usable, Uses Host Name', async () => {
  process.env.LAUNCHDARKLY_SDK_KEY = 'sdk_INVALID';
  const viewerRequest = require('../ViewerRequest');
  console.log("after viewer request init");
  let result: CloudFrontRequest = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'hostnameused.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-athena-px-ldu=00000000-1ced-1ced-bebe-000011112222' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/content/vector.svg',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontRequest;
  expect(result.uri).toBe('/hostnameused/content/vector.svg');
});

test('Content paths resolve to host nested URI.', async () => {
  const viewerRequest = require('../ViewerRequest');
  let result: CloudFrontRequest = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-athena-px-ldu=00000000-1ced-1ced-bebe-000011112222' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/content/vector.svg',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontRequest;
  expect(result.uri).toBe('/childstack/content/vector.svg');
});

test('Bundle paths resolve to host nested URI.', async () => {
  const viewerRequest = require('../ViewerRequest');
  let result: CloudFrontRequest = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-athena-px-ldu=00000000-1ced-1ced-bebe-000011112222' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/workflow.js',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontRequest;
  expect(result.uri).toBe('/childstack/workflow.js');
});

test('Non content - non js paths - resolve to host nested to index.html', async () => {
  const viewerRequest = require('../ViewerRequest');
  let result: CloudFrontRequest = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-athena-px-ldu=00000000-1ced-1ced-bebe-000011112222' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/some/other/path',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontRequest;
  expect(result.uri).toBe('/childstack/index.html');
});

test('favicon resolves to favicon.', async () => {
  const viewerRequest = require('../ViewerRequest');
  let result: CloudFrontRequest = (await viewerRequest.handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'viewer-request',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
                cookie: [{ key: 'Cookie', value: 'X-athena-px-ldu=00000000-1ced-1ced-bebe-000011112222' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/favicon.ico',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontRequest;
  expect(result.uri).toBe('/childstack/content/favicon.ico');
});
