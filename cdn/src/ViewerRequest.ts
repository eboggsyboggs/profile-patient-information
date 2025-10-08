import LaunchDarkly from 'launchdarkly-node-server-sdk';
import { v4 as uuidv4 } from 'uuid';
import { AddAccessControlAllowOriginHeader, AddHSTSHeader } from './HeaderHelpers';
import { CloudFrontHeaders, CloudFrontRequestHandler, CloudFrontResultResponse } from 'aws-lambda';

let ldClient: LaunchDarkly.LDClient | undefined = undefined;
const userCookieKey = 'X-athena-px-ldu';

const GetSelectedStackForUser = async (headers: CloudFrontHeaders, user: string): Promise<string> => {
  // Pull the host header which will be something of the form: subdomain.px.athena.io or subdomain.px.nonprod.athena.io
  // We will use the left most subdomain as the proposed stack.
  let host = headers.host[0].value;
  let proposedStack = host.split('.')[0];
  try {
    await ldClient?.waitForInitialization();
  } catch {
    console.error("Could not intialize ld client, returning propsed stack")
    return proposedStack;
  }
  if (ldClient?.initialized) {
    try {
      // Now ask LaunchDarkly for the stack
      let selectedStack = await ldClient!.variation(
        proposedStack,
        {
          key: user,
          anonymous: true,
        },
        proposedStack
      );
      return selectedStack;
    }
    catch (err) {
      console.error(`Error asking LD for variation on flag ${proposedStack}`, err);
      return proposedStack;
    }
  }

  console.log('LaunchDarkly not found - defaulting to proposedStack');
  return proposedStack;
};

export const GetLaunchDarklyUserFromCookieHeader = async (headers: CloudFrontHeaders): Promise<string | undefined> => {
  if (headers.cookie === undefined)
    return undefined;

  const foundCookie = headers.cookie.find((cookie) => cookie.value.indexOf(userCookieKey) >= 0);
  if (foundCookie === undefined)
    return undefined;

  const prefix = userCookieKey + '=';
  const lduCookie = foundCookie.value
                      .split(";")
                      .map(x => x.trim())
                      .find(x => x.startsWith(prefix));
  if (lduCookie === undefined)
    return undefined;

  return lduCookie.substring(prefix.length);
};

export const handler: CloudFrontRequestHandler = async (event, context) => {
  let request = event.Records[0].cf.request;
  let headers = event.Records[0].cf.request.headers;

  if (!ldClient) {
    try {
      const sdkKey = process.env.LAUNCHDARKLY_SDK_KEY!;
      ldClient = LaunchDarkly.init(sdkKey);
    } catch (err) {
      console.error(`Error initializing LD client`, err);
    }
  }

  let user = await GetLaunchDarklyUserFromCookieHeader(headers);

  // If there was no user - redirect, set the cookie and have them and try again.
  if (!user) {
    const uri = request.querystring ? `${request.uri}?${request.querystring}` : request.uri;
    const response: CloudFrontResultResponse = {
      status: '302',
      statusDescription: 'Found',
      headers: {
        location: [
          {
            key: 'Location',
            value: uri,
          },
        ],
        'set-cookie': [
          {
            key: 'Set-Cookie',
            value: 'X-athena-px-ldu=anon' + uuidv4().substring(0, 4) + '; SameSite=None; Secure',
          },
        ],
      },
    };

    AddHSTSHeader(response);
    AddAccessControlAllowOriginHeader(request, response);

    return response;
  }

  // If there was a user - get the user stack.
  let selectedStack = await GetSelectedStackForUser(headers, user);

  // We are hosting primarily SPA's and Widgets
  // So there are four types of requests we care about
  if (request.uri.startsWith('/content/')) {
    // content files: (e.g. images, fonts, main & vendor js files etc): these are in /content/**/*.*
    request.uri = '/' + selectedStack + request.uri;
  } else if (request.uri.endsWith('.js')) {
    // javascript modules: (e.g. the javascript bundle containing a widget library) - these are in /*.js
    request.uri = '/' + selectedStack + request.uri;
  } else if (request.uri === '/favicon.ico') {
    // point favicon.ico => content/favicon.ico
    request.uri = '/' + selectedStack + '/content' + request.uri;
  } else {
    // Single Page App - Client Side Routed Request: everything else
    request.uri = '/' + selectedStack + '/index.html';
  }

  return request;
};

export const GetLaunchDarklyClient = () => {
  return ldClient;
};
