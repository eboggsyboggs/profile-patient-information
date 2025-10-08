import { CloudFrontRequestEvent, Context } from 'aws-lambda';
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const ssm = new SSMClient({ apiVersion: '2014-11-06', region: "us-east-1" });
const ssmKey = "/px/pxref/nonprod/launchdarkly.client.secret";

async function getLDSdkKey() : Promise<string> {
  console.log('Get SSM Key: ' + ssmKey);
  const command = new GetParameterCommand({ Name: ssmKey, WithDecryption: true });
  const response = await ssm.send(command);
  console.log("returning sdk key " + response.Parameter!.Value!)
  return response.Parameter!.Value!;
}

import { handler, GetLaunchDarklyClient } from '../src/ViewerRequest';
import ev from "./viewerRequestTest.json";

(async () => {
    try {
        process.env.LAUNCHDARKLY_SDK_KEY = await getLDSdkKey();
        const response = await handler(ev as CloudFrontRequestEvent, {} as Context, () => { console.log("SHOULD NOT BE CALLED"); });
        console.dir(response, { depth: null });
        GetLaunchDarklyClient()?.close();
    } catch (e) {
        console.error("error running", e);
    }
})();
