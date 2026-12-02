// All communication with Firebase lives in this file, so the rest of the app never talks to Firebase directly.
import { firebaseConfig } from "./firebase-config.js";

const V = "10.12.2";
const configured = !!(firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("PASTE"));

let auth, db, F = {}, A = {};

export async function init() {
  if (!configured) return { configured: false };
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)
  ]);
  const app = appMod.initializeApp(firebaseConfig);
  A = authMod; F = fsMod;
  auth = A.getAuth(app);
  db = F.getFirestore(app);
  return { configured: true };
}

/* ---------- accounts ---------- */
export function onAuth(cb) {
  return A.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email || "", name: u.displayName || "" } : null));
}
export async function signInGoogle() {
  const provider = new A.GoogleAuthProvider();
  try { await A.signInWithPopup(auth, provider); }
  catch (e) {
    if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) return A.signInWithRedirect(auth, provider);
    throw e;
  }
}
export const signUpEmail = (e, p) => A.createUserWithEmailAndPassword(auth, e, p);
export const signInEmail = (e, p) => A.signInWithEmailAndPassword(auth, e, p);
export const resetPassword = e => A.sendPasswordResetEmail(auth, e);
export const signOut = () => A.signOut(auth);
export async function deleteAccount() { if (auth.currentUser) await A.deleteUser(auth.currentUser); }

/* ---------- helpers ---------- */
const list = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));
const watch = (ref, cb, onErr) => F.onSnapshot(ref, s => cb(s), e => onErr && onErr(e));

/* ---------- profiles ---------- */
export async function getProfile(uid) { const s = await F.getDoc(F.doc(db, "users", uid)); return s.exists() ? s.data() : null; }
export const saveProfile = (uid, data) => F.setDoc(F.doc(db, "users", uid), data);
export const deleteProfile = uid => F.deleteDoc(F.doc(db, "users", uid));
export async function getPrivate(uid) { const s = await F.getDoc(F.doc(db, "users", uid, "private", "me")); return s.exists() ? s.data() : null; }
export const savePrivate = (uid, data) => F.setDoc(F.doc(db, "users", uid, "private", "me"), data);
export const deletePrivate = uid => F.deleteDoc(F.doc(db, "users", uid, "private", "me"));
export const watchUsers = (cb, err) => watch(F.query(F.collection(db, "users"), F.limit(500)), s => cb(list(s)), err);

/* ---------- quests ---------- */
export const watchQuests = (cb, err) => watch(F.query(F.collection(db, "quests"), F.orderBy("at", "desc"), F.limit(200)), s => cb(list(s)), err);
export async function addQuest(data) { const r = await F.addDoc(F.collection(db, "quests"), data); return r.id; }
export const deleteQuest = qid => F.deleteDoc(F.doc(db, "quests", qid));

/* ---------- party members ---------- */
export const watchMembers = (cb, err) => watch(F.collectionGroup(db, "members"), s => cb(s.docs.map(d => ({ questId: d.ref.parent.parent.id, uid: d.id, ...d.data() }))), err);
export const requestJoin = (qid, uid, role, status) => F.setDoc(F.doc(db, "quests", qid, "members", uid), { role, status, at: Date.now() });
export const decide = (qid, uid, status) => F.updateDoc(F.doc(db, "quests", qid, "members", uid), { status, decidedAt: Date.now() });
export const removeMember = (qid, uid) => F.deleteDoc(F.doc(db, "quests", qid, "members", uid));

/* ---------- contacts, shared only inside a party ---------- */
export const setContact = (qid, uid, text) => F.setDoc(F.doc(db, "quests", qid, "contacts", uid), { text });
export const removeContact = (qid, uid) => F.deleteDoc(F.doc(db, "quests", qid, "contacts", uid));
export const watchContacts = (qid, cb, err) => watch(F.collection(db, "quests", qid, "contacts"), s => cb(list(s)), err);

/* ---------- invites ---------- */
export const invite = (qid, uid, by, role) => F.setDoc(F.doc(db, "invites", qid + "_" + uid), { qid, uid, by, role, at: Date.now() });
export const removeInvite = (qid, uid) => F.deleteDoc(F.doc(db, "invites", qid + "_" + uid));
export const watchInvitesTo = (uid, cb, err) => watch(F.query(F.collection(db, "invites"), F.where("uid", "==", uid)), s => cb(list(s)), err);
export const watchInvitesBy = (uid, cb, err) => watch(F.query(F.collection(db, "invites"), F.where("by", "==", uid)), s => cb(list(s)), err);

/* ---------- reports ---------- */
export const report = data => F.addDoc(F.collection(db, "reports"), data);
