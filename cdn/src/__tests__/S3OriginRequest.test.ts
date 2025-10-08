import { Context, Callback, CloudFrontRequestResult, CloudFrontRequest, CloudFrontResponseResult, CloudFrontRequestEvent } from 'aws-lambda';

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

const usEastBucket = "pxref-fake-bucket.s3.us-east-1.amazonaws.com"
const usWestBucket = "pxref-fake-bucket-2.s3.us-west-2.amazonaws.com";

function getTestEvent (region:string, domainHeader:string | null, uri:string) : CloudFrontRequestEvent {
  let bucket = ""
  switch (region) {
    case "us-west-2":
      bucket = usWestBucket;
      break;
    case "us-east-1":
      bucket = usEastBucket;
      break;
    default:
      throw `unknown region ${region}`;
  }

  let customHeaders = {};
  if (domainHeader) {
    customHeaders =
      {
          "x-athena-px-domain": [{
              "key": "x-athena-px-domain",
              "value": domainHeader
          }]
      }
  }

  return {
    Records: [
      {
        cf: {
          "config": {
            "distributionDomainName": "d111111abcdef8.cloudfront.net",
            "distributionId": "EDFDVBD6EXAMPLE",
            "eventType": "origin-request",
            "requestId": "4TyzHTaYWb1GX1qTfsHhEqV6HUDd_BzoBZnwfnvQc_1oF26ClkoUSEQ=="
        },
          request: {
            headers: {
              host: [{ key: 'Host', value: 'this-flag-does-not-exist.px.athena.io' }],
            },
            clientIp: '0.0.0.0',
            method: 'GET',
            origin: {
              s3: {
                  authMethod: "origin-access-identity",
                  customHeaders: customHeaders,
                  domainName: usEastBucket,
                  path: "",
                  region: region
              }
            },
            querystring: '',
            uri: uri,
          },
        },
      },
    ],
  };
};

// every test by default, if it makes it through the "happy path" of s3OriginRequest
// should route the request to us-west-2
beforeEach(() => {
  jest.resetModules();
  jest.resetAllMocks();
  jest.mock('dns', () => ({
    resolveTxt: (
                  hostname:string,
                  callback : (err:NodeJS.ErrnoException | null, records:string[][]
                ) => void) => {
      callback(null, [[`region=us-west-2&bucket=${usWestBucket}`]]);
    }
  }))
});

const callback: Callback<CloudFrontRequestResult> = () => {
  fail('Callback not expected to be invoked.');
};

test('No domain present, return original request', async () => {
  const s3OriginRequest = require('../S3OriginRequest');
  const ev = getTestEvent("us-east-1", null, '/pxrefdemo-pxee559/index.html');
  const result: CloudFrontRequest = (await s3OriginRequest.handler(
    ev,
    context,
    callback
  )) as CloudFrontRequest;

  expect(result?.origin?.s3?.domainName).toBe(usEastBucket);
  expect(result?.origin?.s3?.region).toBe("us-east-1");
  expect(result?.uri).toBe(ev.Records[0].cf.request.uri);
});

test('Domain provided, but no content path, process DNS entry', async () => {
  const s3OriginRequest = require('../S3OriginRequest');
  const ev = getTestEvent("us-east-1", "px.nonprod.athenahealth.com", '/pxrefdemo-pxee559/index.html');

  const result: CloudFrontRequest = (await s3OriginRequest.handler(
    ev,
    context,
    callback
  )) as CloudFrontRequest;

  expect(result?.origin?.s3?.domainName).toBe(usWestBucket);
  expect(result?.origin?.s3?.region).toBe("us-west-2");
  expect(result?.uri).toBe(ev.Records[0].cf.request.uri);
});

test('Domain provided, subpath is provided, process DNS entry', async () => {
  const s3OriginRequest = require('../S3OriginRequest');
  const ev = getTestEvent("us-east-1", "px.nonprod.athenahealth.com", "/pxrefdemo-pxee559/content/2.71eef45af0220eddcedb.css");

  const result: CloudFrontRequest = (await s3OriginRequest.handler(
    ev,
    context,
    callback
  )) as CloudFrontRequest;

  expect(result?.origin?.s3?.domainName).toBe(usWestBucket);
  expect(result?.origin?.s3?.region).toBe("us-west-2");
  expect(result?.uri).toBe(ev.Records[0].cf.request.uri);
});

test('Domain provided with invalid name, return original request', async () => {
  const s3OriginRequest = require('../S3OriginRequest');
  const ev = getTestEvent("us-east-1", "px.nonprod.notathenahealth.com", "/pxrefdemo-pxee559/index.html");

  const result: CloudFrontRequest = (await s3OriginRequest.handler(
    ev,
    context,
    callback
  )) as CloudFrontRequest;

  expect(result?.origin?.s3?.domainName).toBe(usEastBucket);
  expect(result?.origin?.s3?.region).toBe("us-east-1");
  expect(result?.uri).toBe(ev.Records[0].cf.request.uri);
});

test('DNS lookup fails, return original request', async () => {
  jest.resetAllMocks();
  jest.mock('dns', () => ({
    resolveTxt: (
                  hostname:string,
                  callback : (err:NodeJS.ErrnoException | null, records:string[][]
                ) => void) => {
      callback(new Error("DNS lookup failed"), [[]]);
    }
  }))
  const s3OriginRequest = require('../S3OriginRequest');
  const ev = getTestEvent("us-east-1", "px.nonprod.athenahealth.com", '/pxrefdemo-pxee559/index.html');

  const result: CloudFrontRequest = (await s3OriginRequest.handler(
    ev,
    context,
    callback
  )) as CloudFrontRequest;

  expect(result?.origin?.s3?.domainName).toBe(usEastBucket);
  expect(result?.origin?.s3?.region).toBe("us-east-1");
  expect(result?.uri).toBe(ev.Records[0].cf.request.uri);
});

test('DNS lookup returns empty record, return original request', async () => {
  jest.resetAllMocks();
  jest.mock('dns', () => ({
    resolveTxt: (
                  hostname:string,
                  callback : (err:NodeJS.ErrnoException | null, records:string[][]
                ) => void) => {
      callback(null, [[]]);
    }
  }))
  const s3OriginRequest = require('../S3OriginRequest');
  const ev = getTestEvent("us-east-1", "px.nonprod.athenahealth.com", '/pxrefdemo-pxee559/index.html');

  const result: CloudFrontRequest = (await s3OriginRequest.handler(
    ev,
    context,
    callback
  )) as CloudFrontRequest;

  expect(result?.origin?.s3?.domainName).toBe(usEastBucket);
  expect(result?.origin?.s3?.region).toBe("us-east-1");
  expect(result?.uri).toBe(ev.Records[0].cf.request.uri);
});

test('Unexpected URI is passed, return original request', async () => {
  const s3OriginRequest = require('../S3OriginRequest');
  const ev = getTestEvent("us-east-1", "px.nonprod.athenahealth.com", '/pxrefdemo-pxee559/notcontent/somethingbad.jpg');

  const result: CloudFrontRequest = (await s3OriginRequest.handler(
    ev,
    context,
    callback
  )) as CloudFrontRequest;
  expect(result?.origin?.s3?.domainName).toBe(usEastBucket);
  expect(result?.origin?.s3?.region).toBe("us-east-1");
  expect(result?.uri).toBe(ev.Records[0].cf.request.uri);
});

test('DNS lookup returns invalid entry, return original request', async () => {
  jest.resetAllMocks();
  jest.mock('dns', () => ({
    resolveTxt: (
                  hostname:string,
                  callback : (err:NodeJS.ErrnoException | null, records:string[][]
                ) => void) => {
      callback(null, [["invalid value"]]);
    }
  }))
  const s3OriginRequest = require('../S3OriginRequest');
  const ev = getTestEvent("us-east-1", "px.nonprod.athenahealth.com", '/pxrefdemo-pxee559/index.html');

  const result: CloudFrontRequest = (await s3OriginRequest.handler(
    ev,
    context,
    callback
  )) as CloudFrontRequest;

  expect(result?.origin?.s3?.domainName).toBe(usEastBucket);
  expect(result?.origin?.s3?.region).toBe("us-east-1");
  expect(result?.uri).toBe(ev.Records[0].cf.request.uri);
});
