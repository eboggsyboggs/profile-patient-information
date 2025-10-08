import { CloudFrontResponseHandler } from 'aws-lambda';
import {
  AddAccessControlAllowOriginHeader,
  AddCacheControlHeader,
  AddHSTSHeader,
  AddXContentTypeOptionsHeader,
  AddContentSecurityPolicyHeader,
} from './HeaderHelpers';

export const handler: CloudFrontResponseHandler = async (event, context) => {
  let response = event.Records[0].cf.response;
  let request = event.Records[0].cf.request;
  let headers = response.headers;

  AddHSTSHeader(response);
  AddXContentTypeOptionsHeader(response);
  // uncommenting below generates "EvalError: Refused to evaluate a string as JavaScript because 'unsafe-eval' is not an allowed source of script"
  // AddContentSecurityPolicyHeader(response);

  let maxAge = 0; // Noncontent get a "no-cache" to always revalidate
  if (request.uri.includes('/content/')) {
    // Cache content for content - persist for 7 days (60 seconds * 60 minutes * 24 hours * 7 days)
    maxAge = 604800;
    AddAccessControlAllowOriginHeader(request, response); // fonts may require CORS headers
  }
  AddCacheControlHeader(response, maxAge);

  // Indicate where this came from to ease debugging.
  response.headers['x-athena-px-resolved-uri'] = [{ key: 'X-athena-px-resolved-uri', value: request.uri }];

  // don't allow site to be embedded in iframe
  headers['x-frame-options'] = [{ key: 'X-Frame-Options', value: 'DENY' }];

  if (request.origin?.s3?.region)
    headers['x-athena-px-region'] = [{ key: 'X-athena-px-region', value: request.origin.s3.region }];

  return response;
};
