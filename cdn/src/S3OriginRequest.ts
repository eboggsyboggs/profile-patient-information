import { resolveTxt } from 'dns';
import { parse as parseQueryString } from 'querystring';

import {
  CloudFrontRequestHandler,
  CloudFrontOrigin,
  CloudFrontS3Origin,
} from 'aws-lambda';

export const handler: CloudFrontRequestHandler = async (event, context) => {
  const request = event.Records[0].cf.request;
  console.log('original request');
  console.log(JSON.stringify(request));
  const headers = event.Records[0].cf.request.headers;
  // see https://aws.amazon.com/blogs/apn/using-amazon-cloudfront-with-multi-region-amazon-s3-origins/ for inspiration

  let stack = ""
  const indexRegex = /\/([^\/]*)\/index.html/gi;
  const contentRegex = /\/([^\/]*)\/content\/.*/gi
  const m = indexRegex.exec(request.uri) || contentRegex.exec(request.uri);
  if (m) {
    stack = m[1]
  } else {
    console.error(`A URI was passed in that can't be processed: ${request.uri}`);
    return request;
  }

  if (!request.origin?.s3?.customHeaders["x-athena-px-domain"]) {
    console.error(`No x-athena-px-domain header provided for ${request.uri}`);
    return request;
  }
  const domain = request.origin.s3.customHeaders["x-athena-px-domain"][0].value;
  if (!domain || !(domain.endsWith(".athenahealth.com") || domain.endsWith(".athena.io"))) {
    console.error(`Domain ${domain} will not be processed`);
    return request; // don't honor requests to check TXT records outside of these domains
  }

  const hostname = `${stack}.${domain}`;

  try {
    const record = await getTXTRecord(hostname);

    // region=${AWS::Region}&bucket=${bucket}
    const parsed = parseQueryString(record);
    if (parsed.region && parsed.bucket) {
      console.log(`setting region to ${parsed.region} and bucket ${parsed.bucket}`)
      request.origin = request.origin ?? ({} as CloudFrontOrigin);
      request.origin.s3 = request.origin.s3 ?? ({} as CloudFrontS3Origin);
      request.origin.s3.region = parsed.region as string;
      request.origin.s3.domainName = parsed.bucket as string;
      request.headers['host'] = [{ key: 'host', value: parsed.bucket as string }];
    }
    console.log('final request');
    console.log(JSON.stringify(request));
  } catch (err) {
    console.error(err);
  }
  return request;
};

async function getTXTRecord(hostname: string): Promise<string> {
  return new Promise((resolve, reject) => {
    resolveTxt(hostname, (err, records) => {
      if (err) return reject(err);

      console.log(`Resolved ${hostname} to:`);
      console.log(records);
      /**
       * records is a multidimentional array, so:
       * select a random element from the outermust array to get one record
       * each record should only contain one chunk (array is created by
       * assuming a record is CSV), so select the first element.
       */
      if (!records) {
        return reject("${hostname} not found");
      }
      if (records.length == 0) {
        return reject("No records found for ${hostname}");
      }
      const value = records[Math.floor(Math.random() * records.length)][0];
      resolve(value);
    });
  });
}
