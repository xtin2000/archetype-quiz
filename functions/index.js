// Sends iPhone notifications when someone asks to join a quest, is invited, or is accepted.
const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { defineSecret, defineString } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { buildMessage } = require("./messages");
const { sendApns } = require("./apns");

initializeApp();
const db = getFirestore();

const APNS_KEY = defineSecret("APNS_KEY");      // the text of the .p8 key file from Apple
const APNS_KEY_ID = defineString("APNS_KEY_ID"); // the key's 10-character ID
const APNS_TEAM_ID = defineString("APNS_TEAM_ID"); // your Apple developer Team ID
const BUNDLE_ID = "com.xtin2000.archetypequests";
const opts = { region: "us-central1", secrets: [APNS_KEY], maxInstances: 5 };

async function nick(uid) {
  const s = await db.doc("users/" + uid).get();
  return (s.exists && s.get("nick")) || "Someone";
}
async function questTitle(qid) {
  const s = await db.doc("quests/" + qid).get();
  return s.exists ? { title: s.get("title") || "your quest", owner: s.get("owner") } : null;
}

async function notify(uid, msg) {
  if (!uid || !msg) return;
  const ref = db.doc("users/" + uid + "/private/push");
  const snap = await ref.get();
  const tokens = (snap.exists && snap.get("tokens")) || [];
  if (!tokens.length) return;
  const cfg = { key: APNS_KEY.value(), keyId: APNS_KEY_ID.value(), teamId: APNS_TEAM_ID.value(), bundleId: BUNDLE_ID };
  const results = await Promise.all(tokens.map(t => sendApns(cfg, t, msg, { tab: "quests" })));
  const dead = tokens.filter((t, i) => results[i].dead);
  results.filter(r => !r.ok && !r.dead).forEach(r => logger.warn("Push failed", { status: r.status, reason: r.reason }));
  if (dead.length) await ref.update({ tokens: FieldValue.arrayRemove(...dead) });
}

exports.onMemberCreated = onDocumentCreated({ ...opts, document: "quests/{qid}/members/{uid}" }, async event => {
  const m = event.data && event.data.data();
  if (!m) return;
  const q = await questTitle(event.params.qid);
  if (!q) return;
  const kind = m.status === "accepted" ? "joined" : m.status === "requested" ? "request" : null;
  await notify(q.owner, buildMessage(kind, { actor: await nick(event.params.uid), quest: q.title, role: m.role }));
});

exports.onMemberUpdated = onDocumentUpdated({ ...opts, document: "quests/{qid}/members/{uid}" }, async event => {
  const before = event.data.before.data(), after = event.data.after.data();
  if (!after || before.status === "accepted" || after.status !== "accepted") return;
  const q = await questTitle(event.params.qid);
  if (!q) return;
  await notify(event.params.uid, buildMessage("accepted", { actor: await nick(q.owner), quest: q.title, role: after.role }));
});

exports.onInviteCreated = onDocumentCreated({ ...opts, document: "invites/{id}" }, async event => {
  const iv = event.data && event.data.data();
  if (!iv) return;
  const q = await questTitle(iv.qid);
  if (!q) return;
  await notify(iv.uid, buildMessage("invite", { actor: await nick(iv.by), quest: q.title, role: iv.role }));
});
