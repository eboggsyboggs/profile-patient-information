import { CloudFrontRequestEvent, Context } from 'aws-lambda';

import { handler } from '../src/S3OriginRequest';
import ev from "./s3OriginRequestTest.json";

(async () => {
    try {
        const response = await handler(ev as CloudFrontRequestEvent, {} as Context, (err, cb) => { console.log("SHOULD NOT BE CALLED"); });
        console.dir(response, { depth: null });
    } catch (e) {
        console.error("error running", e);
    }
})();
