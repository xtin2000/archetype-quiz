// Sends one notification to one iPhone through Apple's push service.
const http2 = require("node:http2");
const crypto = require("node:crypto");

const HOSTS = { production: "https://api.push.apple.com", sandbox: "https://api.sandbox.push.apple.com" };
let cached = { token: null, at: 0 };

function b64url(buf) { return Buffer.from(buf).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_"); }

// Apple wants a signed token, refreshed at most once every 20 minutes and at least once an hour.
function authToken(key, keyId, teamId) {
  const now = Math.floor(Date.now() / 1000);
  if (cached.token && now - cached.at < 45 * 60) return cached.token;
  const head = b64url(JSON.stringify({ alg: "ES256", kid: keyId }));
  const body = b64url(JSON.stringify({ iss: teamId, iat: now }));
  const sig = crypto.sign("sha256", Buffer.from(head + "." + body), { key, dsaEncoding: "ieee-p1363" });
  cached = { token: head + "." + body + "." + b64url(sig), at: now };
  return cached.token;
}

function post(host, deviceToken, payload, headers) {
  return new Promise(resolve => {
    const client = http2.connect(host);
    client.on("error", e => resolve({ status: 0, reason: String(e && e.message) }));
    const req = client.request({ ":method": "POST", ":path": "/3/device/" + deviceToken, ...headers });
    let status = 0, data = "";
    req.on("response", h => { status = h[":status"]; });
    req.on("data", c => { data += c; });
    req.on("end", () => { client.close(); let reason = ""; try { reason = JSON.parse(data).reason || ""; } catch (e) {} resolve({ status, reason }); });
    req.on("error", e => { client.close(); resolve({ status: 0, reason: String(e && e.message) }); });
    req.end(JSON.stringify(payload));
  });
}

// Tries the App Store service first, then the one used by apps installed straight from Xcode.
async function sendApns({ key, keyId, teamId, bundleId }, deviceToken, { title, body }, data = {}) {
  const headers = { authorization: "bearer " + authToken(key, keyId, teamId), "apns-topic": bundleId, "apns-push-type": "alert", "apns-priority": "10" };
  const payload = { aps: { alert: { title, body }, sound: "default" }, ...data };
  let res = await post(HOSTS.production, deviceToken, payload, headers);
  if (res.status === 400 && res.reason === "BadDeviceToken") res = await post(HOSTS.sandbox, deviceToken, payload, headers);
  const dead = res.status === 410 || res.reason === "BadDeviceToken" || res.reason === "Unregistered";
  return { ok: res.status === 200, dead, status: res.status, reason: res.reason };
}

module.exports = { sendApns, authToken };
