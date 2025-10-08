function getToken(expireTime) {
    const root = "https://pxoidc-api-candidate-mirror.px.nonprod.athena.io";

    // This token will be dynamically updated via API by the DastScan pipeline
    var injectedOktaToken = "placeholder";

    var req1 = new Request(root + "/token/create");
    req1.Method = "POST";
    req1.Body = '{"expiry": "' + expireTime + '", "claimInfo": {"ContextId": ["432"]}}';
    req1.Headers.add("Content-Type", "application/json");
    req1.Headers.add("Authorization", "Bearer " + injectedOktaToken);

    var result1 = invicti.request(req1);
    var res1 = JSON.parse(result1.body);

    return res1.access_token;
}

function getExpireTimeString() {
    var expireTime = new Date();
    expireTime.setTime(expireTime.getTime() + (30*60*1000)); // will expire 30 minutes later
    return expireTime.toISOString();
}

function isEmpty(value){
  return (value === null || value.length === 0);
}

function cacheToken(){
    var expireTime = getExpireTimeString();
    var header = getToken(expireTime);
    invicti.setGlobalVariable("PXOIDC-Auth", header);
    invicti.setGlobalVariable("PXOIDC-expireTime", expireTime);
    return header;
}


var header = invicti.getGlobalVariable("PXOIDC-Auth");
var expireTime = invicti.getGlobalVariable("PXOIDC-expireTime");

// refresh 10 second early as grace period
var refreshTime = new Date(Date.now() + (10*1000))

if (isEmpty(header)) {
    header = cacheToken();
} else if (new Date(expireTime.toString()) < refreshTime) {
    header = cacheToken();
}

request.headers["Authorization"] = "Bearer " + header;
request.headers["PXOIDC-expireTime"] = expireTime;
