
import { CloudFrontHeaders } from 'aws-lambda';

import { GetLaunchDarklyUserFromCookieHeader } from "../ViewerRequest"

beforeEach(() => {
    jest.resetModules();
});

test ("When parsing a headers with no cookie", async() => {
    const headers:CloudFrontHeaders = {};

    const foundUserId = await GetLaunchDarklyUserFromCookieHeader(headers);
    expect(foundUserId).toBeUndefined();
});

test ("When parsing a cookie with no launch darkly user", async() => {
    const headers:CloudFrontHeaders = {
        "cookie": [
            {
                "key": "Cookie",
                "value": "Some-other-cookie=value"
            }
        ],
    }

    const foundUserId = await GetLaunchDarklyUserFromCookieHeader(headers);
    expect(foundUserId).toBeUndefined();
});

test ("When parsing a cookie with only the launch darkly user token as the value", async() => {
    const uid = "773d6709-9b85-4b0a-adfa-b3158b7ff93a";
    const headers:CloudFrontHeaders = {
        "cookie": [
            {
                "key": "Cookie",
                "value": "X-athena-px-ldu=" + uid
            }
        ],
    };

    const foundUserId = await GetLaunchDarklyUserFromCookieHeader(headers);
    expect(foundUserId).toBe(uid);
});

test ("When parsing a cookie with the launch darkly user token at the start the value", async() => {
    const uid = "773d6709-9b85-4b0a-adfa-b3158b7ff93a";
    const headers:CloudFrontHeaders = {
        "cookie": [
            {
                "key": "Cookie",
                "value": `X-athena-px-ldu=${uid}; amp_bc1a45=vyQhHdYPBG9RWtD09Katjw...1fddqmmtd.1fddqmn0h.4d.b.4o; amp_ac7b3a=vnvr9Ww_sZR0D2ev3MP4ye...1fc6l2rnc.1fc6lehof.c.6.i`
            }
        ],
    };

    const foundUserId = await GetLaunchDarklyUserFromCookieHeader(headers);
    expect(foundUserId).toBe(uid);
});

test ("When parsing a cookie with the launch darkly user token in the middle of the value", async() => {
    const uid = "773d6709-9b85-4b0a-adfa-b3158b7ff93a";
    const headers:CloudFrontHeaders = {
        "cookie": [
            {
                "key": "Cookie",
                "value": `amp_ac7b3a=vnvr9Ww_sZR0D2ev3MP4ye...1fc6l2rnc.1fc6lehof.c.6.i; X-athena-px-ldu=${uid}; amp_bc1a45=vyQhHdYPBG9RWtD09Katjw...1fddqmmtd.1fddqmn0h.4d.b.4o`
            }
        ],
    };

    const foundUserId = await GetLaunchDarklyUserFromCookieHeader(headers);
    expect(foundUserId).toBe(uid);
});

test ("When parsing a cookie with the launch darkly user token at the end the value", async() => {
    const uid = "773d6709-9b85-4b0a-adfa-b3158b7ff93a";
    const headers:CloudFrontHeaders = {
        "cookie": [
            {
                "key": "Cookie",
                "value": `amp_bc1a45=vyQhHdYPBG9RWtD09Katjw...1fddqmmtd.1fddqmn0h.4d.b.4o; amp_ac7b3a=vnvr9Ww_sZR0D2ev3MP4ye...1fc6l2rnc.1fc6lehof.c.6.i; X-athena-px-ldu=${uid}`
            }
        ],
    };

    const foundUserId = await GetLaunchDarklyUserFromCookieHeader(headers);
    expect(foundUserId).toBe(uid);
});
