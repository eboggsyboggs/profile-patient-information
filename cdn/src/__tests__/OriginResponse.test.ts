import { handler } from '../OriginResponse';
import { Context, Callback, CloudFrontResponse, CloudFrontResponseResult } from 'aws-lambda';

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

const callback: Callback<CloudFrontResponseResult> = () => {
  fail('Callback not expected to be invoked.');
};

test('Content response has HSTS and 7 day cache.', async () => {
  let result: CloudFrontResponse = (await handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'origin-response',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/childstack/content/vector.svg',
            },
            response: {
              headers: {},
              status: '200',
              statusDescription: 'OK',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponse;

  expect(result.headers['strict-transport-security']).toStrictEqual([
    { key: 'Strict-Transport-Security', value: 'max-age=300; includeSubdomains; preload' },
  ]);

  expect(result.headers['cache-control']).toStrictEqual([{ key: 'Cache-Control', value: 'max-age=604800' }]);
});

test('Favicon response has HSTS and 7 day cache.', async () => {
  let result: CloudFrontResponse = (await handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'origin-response',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/childstack/content/favico.ico',
            },
            response: {
              headers: {},
              status: '200',
              statusDescription: 'OK',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponse;

  expect(result.headers['strict-transport-security']).toStrictEqual([
    { key: 'Strict-Transport-Security', value: 'max-age=300; includeSubdomains; preload' },
  ]);

  expect(result.headers['cache-control']).toStrictEqual([{ key: 'Cache-Control', value: 'max-age=604800' }]);
});

test('Index response has HSTS and no-cache', async () => {
  let result: CloudFrontResponse = (await handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'origin-response',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/childstack/index.html',
            },
            response: {
              headers: {},
              status: '200',
              statusDescription: 'OK',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponse;

  expect(result.headers['strict-transport-security']).toStrictEqual([
    { key: 'Strict-Transport-Security', value: 'max-age=300; includeSubdomains; preload' },
  ]);

  expect(result.headers['cache-control']).toStrictEqual([{ key: 'Cache-Control', value: 'no-cache' }]);
});

test('Workflow response has HSTS and no-cache', async () => {
  let result: CloudFrontResponse = (await handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'origin-response',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/childstack/workflow.js',
            },
            response: {
              headers: {},
              status: '200',
              statusDescription: 'OK',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponse;

  expect(result.headers['strict-transport-security']).toStrictEqual([
    { key: 'Strict-Transport-Security', value: 'max-age=300; includeSubdomains; preload' },
  ]);

  expect(result.headers['cache-control']).toStrictEqual([{ key: 'Cache-Control', value: 'no-cache' }]);
});

test('Response has header to indicate resolved uri.', async () => {
  let result: CloudFrontResponse = (await handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'origin-response',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/childstack/content/vector.svg',
            },
            response: {
              headers: {},
              status: '200',
              statusDescription: 'OK',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponse;

  expect(result.headers['x-athena-px-resolved-uri']).toStrictEqual([
    { key: 'X-athena-px-resolved-uri', value: '/childstack/content/vector.svg' },
  ]);
});

test('Response for content includes CORS headers.', async () => {
  let result: CloudFrontResponse = (await handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'origin-response',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.athenahealth.com' }],
                origin: [{ key: 'Origin', value: 'https://demo.athenahealth.com/' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/childstack/content/font.woff',
            },
            response: {
              headers: {},
              status: '200',
              statusDescription: 'OK',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponse;

  expect(result.headers['access-control-allow-origin']).toStrictEqual([
    { key: 'Access-Control-Allow-Origin', value: 'https://demo.athenahealth.com' },
  ]);
});

test('Response for index.html DOES NOT include CORS headers.', async () => {
  let result: CloudFrontResponse = (await handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'origin-response',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.athenahealth.com' }],
                origin: [{ key: 'Origin', value: 'https://demo.athenahealth.com/' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/childstack/index.html',
            },
            response: {
              headers: {},
              status: '200',
              statusDescription: 'OK',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponse;

  expect(result.headers['access-control-allow-origin']).toBeUndefined();
});

test('Response has header to deny embedding in iframe.', async () => {
  let result: CloudFrontResponse = (await handler(
    {
      Records: [
        {
          cf: {
            config: {
              eventType: 'origin-response',
              distributionDomainName: 'jest.cloudfront.net',
              distributionId: 'jest',
              requestId: 'jest1',
            },
            request: {
              headers: {
                host: [{ key: 'Host', value: 'childstack.px.athena.io' }],
              },
              clientIp: '0.0.0.0',
              method: 'GET',
              querystring: '',
              uri: '/',
            },
            response: {
              headers: {},
              status: '200',
              statusDescription: 'OK',
            },
          },
        },
      ],
    },
    context,
    callback
  )) as CloudFrontResponse;

  expect(result.headers['x-frame-options']).toStrictEqual([
    { key: 'X-Frame-Options', value: 'DENY' },
  ]);
});
