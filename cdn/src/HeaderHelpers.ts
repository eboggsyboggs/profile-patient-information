import { CloudFrontRequest, CloudFrontResultResponse } from 'aws-lambda';

export const AddAccessControlAllowOriginHeader = (request: CloudFrontRequest, response: CloudFrontResultResponse) => {
  // Generate Access-Control-Allow-Origin header
  let requestedFromDomain = 'unknown';
  if (request.headers['origin'])
    requestedFromDomain = request.headers['origin'][0]['value'].toLowerCase().replace(/\/+$/, '');

  console.log(`requestedFromDomain ${requestedFromDomain}`);

  let origin = 'DENY';
  if (
    requestedFromDomain.endsWith('athena.io') ||
    requestedFromDomain.endsWith('athenahealth.com') ||
    requestedFromDomain.match(/^http:\/\/(localhost|127.0.0.1):[0-9]+\/?$/g)
  )
    origin = requestedFromDomain;

  response.headers!['access-control-allow-origin'] = [{ key: 'Access-Control-Allow-Origin', value: origin }];
};

export const AddHSTSHeader = (response: CloudFrontResultResponse) => {
  if (!response.headers) {
    response.headers = {};
  }
  // Turn STS on everywhere; using a 5 minute timer - TODO: how long should this be?
  response.headers['strict-transport-security'] = [
    { key: 'Strict-Transport-Security', value: 'max-age=300; includeSubdomains; preload' },
  ];
};

export const AddXContentTypeOptionsHeader = (response: CloudFrontResultResponse) => {
  if (!response.headers) {
    response.headers = {};
  }
  // instruct browsers that support MIME sniffing to use the server-provided Content-Type and not interpret the content as a different content type,
  // closing a loophole that may allow attackers to do malicious things
  response.headers['x-content-type-options'] = [{ key: 'X-Content-Type-Options', value: 'nosniff' }];
};

export const AddCacheControlHeader = (response: CloudFrontResultResponse, maxAgeInSeconds: number) => {
  if (!response.headers) {
    response.headers = {};
  }
  if (maxAgeInSeconds > 0) {
    response.headers['cache-control'] = [{ key: 'Cache-Control', value: `max-age=${maxAgeInSeconds}` }];
  } else {
    response.headers['cache-control'] = [{ key: 'Cache-Control', value: 'no-cache' }];
  }
};

export const AddContentSecurityPolicyHeader = (response: CloudFrontResultResponse) => {
  if (!response.headers) {
    response.headers = {};
  }
  // Provide a Content-Security-Policy header that guards against images and scripts and keeps other
  // websites from framing this one. The mere presence of Content-Security-Policy also blocks inline
  // JavaScript unless it's specifically enabled with 'unsafe-inline'.
  response.headers['content-security-policy'] = [
    {
      key: 'Content-Security-Policy',
      value: [
        "frame-ancestors 'none'", // no other pages can frame this one
        "img-src 'self' data: *.athena.io *.athenahealth.com",
        "script-src 'self' *.athena.io *.athenahealth.com",
      ].join('; '),
    },
  ];
};