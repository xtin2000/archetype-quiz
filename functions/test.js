// Quick checks for the notification text and the Apple sign-in token. Run with: npm test
const assert = require("node:assert");
const crypto = require("node:crypto");
const { buildMessage } = require("./messages");

assert.deepStrictEqual(buildMessage("request", { actor: "Kevin", quest: "Garden app", role: "engineer" }), { title: "New request", body: 'Kevin wants to join "Garden app" as the Engineer.' });
assert.strictEqual(buildMessage("invite", { quest: "X", role: "sage" }).body, 'Someone would like you as the Sage in "X".');
assert.strictEqual(buildMessage("accepted", { actor: "Xtin", quest: "X", role: "healer" }).title, "You're in!");
assert.strictEqual(buildMessage("nope", {}), null);

// The signed token must verify with the matching public key.
const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
const pem = privateKey.export({ type: "pkcs8", format: "pem" });
const apns = require("./apns");
const { authToken } = apns;
const jwt = authToken(pem, "ABC123DEFG", "TEAM123456");
const [h, b, s] = jwt.split(".");
const fromB64 = x => Buffer.from(x.replace(/-/g, "+").replace(/_/g, "/"), "base64");
assert.strictEqual(JSON.parse(fromB64(h)).kid, "ABC123DEFG");
assert.strictEqual(JSON.parse(fromB64(b)).iss, "TEAM123456");
assert.ok(crypto.verify("sha256", Buffer.from(h + "." + b), { key: publicKey, dsaEncoding: "ieee-p1363" }, fromB64(s)));
assert.strictEqual(typeof apns.sendApns, "function");
console.log("All notification checks passed.");
