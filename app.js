import { A, ORDER, Q, QUESTS } from "./data.js";
import * as B from "./backend.js";

/* ---------- small helpers ---------- */
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const dot = k => { const d = el("span", "dot"); d.style.background = A[k].c; return d; };
const chip = (k, missing, suffix) => { const c = el("span", "chip" + (missing ? " missing" : "")); c.append(dot(k), document.createTextNode(A[k].n + (suffix || ""))); return c; };
const btn = (label, cls, onClick) => { const b = el("button", "btn " + (cls || ""), label); b.type = "button"; b.addEventListener("click", onClick); return b; };
const article = n => (/^[AEIOU]/.test(n) ? "an " : "a ") + n;
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const norm = s => (s || "").trim().toLowerCase();
function emptyBox(title, text, action) { const d = el("div", "empty"); d.append(el("h3", null, title), el("p", "muted", text)); if (action) { const r = el("div", "row"); r.append(action); d.append(r); } return d; }
function bar(target, blend) { target.textContent = ""; blend.forEach(o => { const i = el("i"); i.style.background = A[o.k].c; i.style.width = o.pct + "%"; target.append(i); }); }
let toastTimer;
function toast(msg) { const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3500); }
function friendly(e) {
  const c = (e && e.code) || "";
  if (c.includes("permission-denied")) return "That was not allowed. Try refreshing the page.";
  if (c.includes("unavailable") || c.includes("network")) return "No connection right now. Try again in a moment.";
  if (c === "auth/invalid-credential" || c === "auth/wrong-password" || c === "auth/user-not-found") return "That email and password do not match.";
  if (c === "auth/email-already-in-use") return "There is already an account with that email. Sign in instead.";
  if (c === "auth/weak-password") return "Use a password with at least 6 characters.";
  if (c === "auth/invalid-email") return "That email address does not look right.";
  if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "Sign-in was closed before it finished.";
  if (c === "auth/unauthorized-domain") return "Google sign-in is not available here. Use email instead.";
  return "Something went wrong. Try again.";
}
async function run(p, ok) { try { await p; if (ok) toast(ok); return true; } catch (e) { console.error(e); toast(friendly(e)); return false; } }

/* ---------- quiz (kept on this device until saved) ---------- */
const KEY = "archetype-quiz-v2";
function shuffled() { const a = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function fresh() { return { i: 0, picks: Q.map(() => []), order: Q.map(shuffled), done: false }; }
function loadLocal() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.picks && s.picks.length === Q.length && s.order) return s; } catch (e) {} return null; }
function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
let S = loadLocal() || fresh();
let quizOpen = false;

function scoreBlend() {
  const score = {}; ORDER.forEach(k => score[k] = 0);
  S.picks.forEach((p, qi) => p.forEach((ai, r) => { score[Q[qi][2][ai][1]] += r === 0 ? 2 : 1; }));
  const top = ORDER.filter(k => score[k] > 0).sort((a, b) => score[b] - score[a]).slice(0, 4);
  const total = top.reduce((s, k) => s + score[k], 0);
  const out = top.map(k => ({ k, pct: Math.round(score[k] / total * 100) }));
  if (out.length) out[0].pct += 100 - out.reduce((s, o) => s + o.pct, 0);
  return out;
}
const cleanBlend = b => Array.isArray(b) ? b.filter(o => o && A[o.k] && typeof o.pct === "number").slice(0, 4) : [];

/* ---------- app state ---------- */
let configured = false, user = null, me = null, priv = { contact: "", blocked: [] };
let users = {}, quests = [], members = [], invitesTo = [], invitesBy = [];
let unsubs = [], contactSubs = {}, contacts = {};
let tab = "you", questFilter = "all", peopleFilter = "similar";
let formFilled = false, openInvite = new Set(), openReport = new Set(), armed = new Set();

function myBlend() { const b = me && cleanBlend(me.blend); return b && b.length ? b : (S.done ? scoreBlend() : []); }
const myKeys = () => myBlend().map(o => o.k);
const blocked = uid => (priv.blocked || []).includes(uid);
const nameOf = uid => uid === (user && user.uid) ? "You" : ((users[uid] && users[uid].nick) || "Someone");
const ready = () => configured && user && me;

/* ---------- quest helpers ---------- */
function partyOf(q) {
  const def = QUESTS[q.type] || QUESTS[0];
  const roles = def[2].map(k => ({ k, core: true, who: null })).concat(def[3].map(k => ({ k, core: false, who: null })));
  const fill = (k, uid) => { const r = roles.find(x => x.k === k && !x.who); if (r) r.who = uid; };
  if (q.ownerRole) fill(q.ownerRole, q.owner);
  const ms = members.filter(m => m.questId === q.id);
  ms.filter(m => m.status === "accepted").sort((a, b) => a.at - b.at).forEach(m => fill(m.role, m.uid));
  return { def, roles, ms };
}
function myMembership(q) { return user ? members.find(m => m.questId === q.id && m.uid === user.uid) : null; }
function inParty(q) { if (!user) return false; if (q.owner === user.uid) return true; const m = myMembership(q); return !!(m && m.status === "accepted"); }
const visibleQuests = () => quests.filter(q => QUESTS[q.type] && !blocked(q.owner));

/* ---------- You tab ---------- */
function renderQ() {
  const [text, past, answers] = Q[S.i];
  $("qCount").textContent = "Question " + (S.i + 1) + " of " + Q.length;
  $("bar").style.width = (S.i / Q.length * 100) + "%";
  $("qText").textContent = text;
  $("qHint").textContent = (past ? "Never happened? Pick the closest thing you remember, or skip. " : "") + "Tap a second answer if it also fits.";
  const box = $("answers"); box.textContent = "";
  const picks = S.picks[S.i];
  S.order[S.i].forEach(ai => {
    const b = el("button", "answer"); b.type = "button";
    const r = picks.indexOf(ai);
    if (r === 0) b.classList.add("r1"); if (r === 1) b.classList.add("r2");
    b.setAttribute("aria-pressed", r >= 0 ? "true" : "false");
    b.append(el("span", "t", answers[ai][0]), el("span", "rank", r === 1 ? "2nd" : "1st"));
    b.addEventListener("click", () => {
      const p = S.picks[S.i], at = p.indexOf(ai);
      if (at >= 0) p.splice(at, 1); else if (p.length < 2) p.push(ai); else p[1] = ai;
      saveLocal(); renderQ();
    });
    box.append(b);
  });
  $("nextBtn").disabled = picks.length === 0;
  $("nextBtn").textContent = S.i === Q.length - 1 ? "See my blend" : "Next";
  $("backBtn").disabled = S.i === 0;
}
async function advance() {
  if (S.i < Q.length - 1) { S.i++; saveLocal(); renderQ(); window.scrollTo(0, 0); return; }
  S.done = true; saveLocal(); quizOpen = false;
  const blend = scoreBlend();
  if (ready() && blend.length) { me = { ...me, blend, at: Date.now() }; await run(B.saveProfile(user.uid, me), "Your new blend is saved."); }
  renderAll(); window.scrollTo(0, 0);
}

function renderYou() {
  const blend = myBlend();
  const mode = quizOpen ? "quiz" : (blend.length || S.done ? "result" : "intro");
  $("intro").hidden = mode !== "intro"; $("quiz").hidden = mode !== "quiz"; $("result").hidden = mode !== "result";
  $("signInBox").hidden = !configured || !!user || quizOpen;
  $("profileForm").hidden = !configured || !user || quizOpen;
  $("profileNeedsQuiz").hidden = blend.length > 0;
  $("profileHeading").textContent = me ? "Your profile" : "Finish your profile";
  $("adultRow").hidden = !!me;
  $("dangerBox").hidden = !me;
  if (mode === "intro") { $("startBtn").textContent = S.picks.some(p => p.length) || S.i > 0 ? "Continue the quiz" : "Start the quiz"; return; }
  if (mode === "quiz") { renderQ(); return; }
  const rows = $("blendRows"), panel = $("mainPanel");
  rows.textContent = ""; panel.textContent = "";
  if (!blend.length) {
    $("rTitle").textContent = "No answers yet";
    $("rLead").textContent = "You skipped every question, so there is nothing to score. Retake the quiz and answer at least a few.";
    $("blendBar").textContent = ""; panel.hidden = true; return;
  }
  panel.hidden = false;
  const main = A[blend[0].k], keys = blend.map(o => o.k);
  $("rTitle").textContent = "The " + main.n;
  $("rLead").textContent = blend.length > 1 ? "Your main archetype is the " + main.n + ", with " + blend.slice(1).map(o => A[o.k].n).join(", ") + " in the mix." : "Every answer you gave pointed to one archetype.";
  bar($("blendBar"), blend);
  blend.forEach(o => { const r = el("div", "blendrow"); r.append(dot(o.k), el("h3", null, A[o.k].n), el("span", "pct", o.pct + "%"), el("p", "gift muted", A[o.k].gift)); rows.append(r); });
  const kv = (label, text) => { const d = el("div", "kv"); d.append(el("p", "label", label), typeof text === "string" ? el("p", null, text) : text); return d; };
  const needs = el("div", "chips"); main.needs.forEach(k => needs.append(chip(k, !keys.includes(k))));
  panel.append(el("h3", null, "As " + article(main.n)), kv("Your gift", main.gift), kv("Your gap", main.gap), kv("Your shadow side", main.shadow), kv("Your biggest fear", main.fear), kv("Shows up as", main.sub), kv("Who covers your gap", needs), kv("Without your partner", main.without));
}
function fillProfileForm() {
  if (formFilled || !user) return; formFilled = true;
  $("fNick").value = me ? me.nick : str(user.name, 40);
  $("fCity").value = me ? me.city || "" : "";
  $("fAbout").value = me ? me.about || "" : "";
  $("fContact").value = priv.contact || "";
}

/* ---------- Quests tab ---------- */
function gate(target, body) {
  const g = $(target); g.textContent = "";
  let box = null;
  if (!configured) box = emptyBox("Not connected yet", "This copy of the app has no database, so only the quiz works.");
  else if (!user) box = emptyBox("Sign in to see quests", "Quests and people are only visible to signed-in members.", btn("Go to sign in", "", () => showTab("you")));
  else if (!me) box = emptyBox("Finish your profile first", "Add a name and confirm you are 18 or older.", btn("Finish my profile", "", () => showTab("you")));
  else if (!myBlend().length) box = emptyBox("Take the quiz first", "Your blend decides which roles you can fill.", btn("Take the quiz", "", () => { showTab("you"); quizOpen = true; renderYou(); }));
  if (box) g.append(box);
  $(body).hidden = !!box;
  return !box;
}

function renderInvites(list) {
  invitesTo.filter(iv => !blocked(iv.by)).forEach(iv => {
    const q = quests.find(x => x.id === iv.qid);
    if (!q || myMembership(q) || !A[iv.role]) return;
    const d = el("div", "panel");
    d.append(el("p", "label", "You're invited"), el("h3", null, q.title), el("p", null, nameOf(iv.by) + " would like you as the " + A[iv.role].n + "."));
    const r = el("div", "row");
    r.append(btn("Join the party", "small", async () => {
      if (await run(B.requestJoin(q.id, user.uid, iv.role, "accepted"), "You joined " + q.title + ".")) run(B.removeInvite(q.id, user.uid));
    }), btn("No thanks", "ghost small", () => run(B.removeInvite(q.id, user.uid))));
    d.append(r);
    list.append(d);
  });
}

function questCard(q) {
  const { def, roles, ms } = partyOf(q);
  const isOwner = q.owner === user.uid, mine = myMembership(q), keys = myKeys(), party = inParty(q);
  const d = el("div", "item");
  d.append(el("p", "label", def[0] + " · " + (q.mode === "inperson" ? "In person" + (q.city ? ", " + q.city : "") : "Online")), el("h3", null, q.title));
  if (q.desc) d.append(el("p", null, q.desc));
  d.append(el("p", "note", "Organized by " + nameOf(q.owner)));

  roles.forEach(r => {
    const row = el("div", "role");
    row.append(chip(r.k, !r.who, r.core ? "" : " (support)"), el("span", "whoname" + (r.who ? "" : " muted"), r.who ? nameOf(r.who) : "Open"));
    if (!isOwner && !r.who && !mine && keys.includes(r.k)) row.append(btn("Ask to join", "small", () => run(B.requestJoin(q.id, user.uid, r.k, "requested"), "Request sent.")));
    else if (mine && mine.status === "requested" && mine.role === r.k) row.append(btn("Cancel", "ghost small", () => run(B.removeMember(q.id, user.uid))));
    d.append(row);
  });

  const open = roles.filter(r => r.core && !r.who).length;
  d.append(el("p", "note", open ? open + " of 3 core roles still open." : "All three core roles are filled."));
  if (mine && mine.status === "requested") d.append(el("p", "note", "Waiting for " + nameOf(q.owner) + " to answer your request."));
  if (mine && mine.status === "declined") d.append(el("p", "note", nameOf(q.owner) + " said no this time."));
  if (!isOwner && !mine && !roles.some(r => !r.who && keys.includes(r.k))) d.append(el("p", "note", "No open role here matches your blend."));
  if (q.mode === "inperson" && (party || (mine && mine.status === "requested"))) d.append(el("p", "note", "Meeting in person? Meet in a public place the first time."));

  if (isOwner) {
    const reqs = ms.filter(m => m.status === "requested" && !blocked(m.uid));
    if (reqs.length) {
      const s = el("div", "sub"); s.append(el("p", "label", "Asking to join"));
      reqs.forEach(m => {
        const p = users[m.uid];
        const line = el("div", "stack-sm");
        line.append(el("p", null, nameOf(m.uid) + " wants to be the " + (A[m.role] ? A[m.role].n : "?")));
        if (p && cleanBlend(p.blend).length) { const c = el("div", "chips"); cleanBlend(p.blend).forEach(o => c.append(chip(o.k, false, " " + o.pct + "%"))); line.append(c); }
        if (p && p.about) line.append(el("p", "note", p.about));
        const taken = roles.find(r => r.k === m.role && r.who);
        const r = el("div", "row");
        const acc = btn("Accept", "small", () => run(B.decide(q.id, m.uid, "accepted"), nameOf(m.uid) + " joined your party."));
        if (taken && !roles.some(x => x.k === m.role && !x.who)) { acc.disabled = true; line.append(el("p", "note", "That role is already filled.")); }
        r.append(acc, btn("Decline", "ghost small", () => run(B.decide(q.id, m.uid, "declined"))));
        line.append(r); s.append(line);
      });
      d.append(s);
    }
    const openRoles = roles.filter(r => !r.who).map(r => r.k);
    const taken = new Set(ms.map(m => m.uid).concat(invitesBy.filter(iv => iv.qid === q.id).map(iv => iv.uid), [user.uid]));
    const sugg = [];
    Object.keys(users).forEach(uid => {
      if (taken.has(uid) || blocked(uid)) return;
      const b = cleanBlend(users[uid].blend);
      openRoles.forEach(k => { const o = b.find(x => x.k === k); if (o) sugg.push({ uid, k, pct: o.pct, near: q.mode === "inperson" && norm(users[uid].city) && norm(users[uid].city) === norm(q.city) }); });
    });
    sugg.sort((a, b) => (b.near - a.near) || (b.pct - a.pct));
    const seen = new Set(), top = sugg.filter(x => !seen.has(x.uid) && seen.add(x.uid)).slice(0, 5);
    const sent = invitesBy.filter(iv => iv.qid === q.id);
    if (openRoles.length && (top.length || sent.length)) {
      const s = el("div", "sub"); s.append(el("p", "label", "People who could fill an open role"));
      top.forEach(x => {
        const r = el("div", "row");
        r.append(el("span", "grow", nameOf(x.uid) + " · " + A[x.k].n + " " + x.pct + "%" + (x.near ? " · same city" : "")), btn("Invite", "small", () => run(B.invite(q.id, x.uid, user.uid, x.k), "Invite sent.")));
        s.append(r);
      });
      sent.forEach(iv => { const r = el("div", "row"); r.append(el("span", "grow note", "Invited " + nameOf(iv.uid) + " as the " + (A[iv.role] ? A[iv.role].n : "?")), btn("Cancel", "link", () => run(B.removeInvite(q.id, iv.uid)))); s.append(r); });
      d.append(s);
    }
  }

  if (party) {
    const s = el("div", "sub"); s.append(el("p", "label", "Your party's contacts"));
    const list = contacts[q.id] || [];
    const partyIds = [q.owner].concat(ms.filter(m => m.status === "accepted").map(m => m.uid));
    partyIds.forEach(uid => {
      const c = list.find(x => x.id === uid);
      s.append(el("p", c ? null : "note", nameOf(uid) + ": " + (c ? c.text : (uid === user.uid ? "add your contact in your profile" : "no contact added yet"))));
    });
    d.append(s);
  }

  const foot = el("div", "row");
  if (isOwner) {
    const key = "del:" + q.id;
    foot.append(btn(armed.has(key) ? "Tap again to delete" : "Delete quest", "ghost small", () => { if (!armed.has(key)) { armed.add(key); renderQuests(); return; } armed.delete(key); deleteQuestFully(q); }));
  } else {
    if (mine && mine.status === "accepted") foot.append(btn("Leave party", "ghost small", () => leaveQuest(q)));
    foot.append(reportControl("quest", q.id, q.owner));
  }
  d.append(foot);
  return d;
}

function reportControl(kind, id, owner) {
  const key = kind + ":" + id, box = el("div", "row");
  if (!openReport.has(key)) { box.append(btn("Report", "link", () => { openReport.add(key); renderShared(); })); return box; }
  ["Spam", "Rude or harmful", "Fake profile", "Unsafe plan"].forEach(reason => box.append(btn(reason, "ghost small", async () => {
    openReport.delete(key);
    await run(B.report({ by: user.uid, kind, target: id, owner, reason, at: Date.now() }), "Thanks. The report was sent.");
    renderShared();
  })));
  box.append(btn("Cancel", "link", () => { openReport.delete(key); renderShared(); }));
  return box;
}

async function leaveQuest(q) {
  await run(B.removeContact(q.id, user.uid));
  run(B.removeMember(q.id, user.uid), "You left " + q.title + ".");
}
async function deleteQuestFully(q) {
  const jobs = members.filter(m => m.questId === q.id).map(m => B.removeMember(q.id, m.uid).catch(() => {}))
    .concat((contacts[q.id] || []).map(c => B.removeContact(q.id, c.id).catch(() => {})))
    .concat(invitesBy.filter(iv => iv.qid === q.id).map(iv => B.removeInvite(q.id, iv.uid).catch(() => {})));
  await Promise.all(jobs);
  run(B.deleteQuest(q.id), "Quest deleted.");
}

function renderQuests() {
  document.querySelectorAll("#questFilters .pill").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === questFilter ? "true" : "false"));
  if (!gate("questsGate", "questsBody")) return;
  const list = $("questList"); list.textContent = "";
  renderInvites(list);
  const keys = myKeys(), myCity = norm(me.city);
  let qs = visibleQuests();
  const canFill = q => q.owner !== user.uid && !myMembership(q) && partyOf(q).roles.some(r => !r.who && keys.includes(r.k));
  if (questFilter === "fit") qs = qs.filter(canFill);
  if (questFilter === "mine") qs = qs.filter(q => q.owner === user.uid || myMembership(q));
  if (questFilter === "online") qs = qs.filter(q => q.mode === "online");
  if (questFilter === "near") qs = qs.filter(q => q.mode === "inperson" && myCity && norm(q.city) === myCity);
  if (!qs.length) {
    const msg = { all: ["No quests yet", "Nobody has posted a quest yet. Post the first one below."], fit: ["No open roles for you right now", "Check back later, or post your own quest."], mine: ["Nothing here yet", "Quests you post or join show up here."], near: [myCity ? "Nothing in your city yet" : "Add your city first", myCity ? "No in-person quests in " + me.city + " yet." : "Add a city to your profile to see quests near you."], online: ["No online quests yet", "Post one below."] }[questFilter];
    list.append(emptyBox(msg[0], msg[1]));
  }
  qs.forEach(q => list.append(questCard(q)));
}
function fillQuestRoleOptions() {
  const def = QUESTS[+$("qType").value], sel = $("qRole"), keys = myKeys();
  $("qTypeNote").textContent = def[1] + " Needs: " + def[2].map(k => A[k].n).join(", ") + ", with " + def[3].map(k => A[k].n).join(" or ") + " as support.";
  sel.textContent = "";
  const none = el("option", null, "Organizer only, no role"); none.value = ""; sel.append(none);
  def[2].concat(def[3]).filter(k => keys.includes(k)).forEach(k => { const o = el("option", null, A[k].n); o.value = k; sel.append(o); });
}

/* ---------- People tab ---------- */
function vec(b) { const v = {}; b.forEach(o => v[o.k] = o.pct); return v; }
function renderPeople() {
  document.querySelectorAll("#peopleFilters .pill").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === peopleFilter ? "true" : "false"));
  $("peopleLead").textContent = "Find people like you, or the ones who balance you out.";
  if (!gate("peopleGate", "peopleBody")) return;
  const list = $("peopleList"); list.textContent = "";
  const blend = myBlend(), mv = vec(blend), needs = A[blend[0].k].needs, myCity = norm(me.city);
  let people = Object.keys(users).filter(uid => uid !== user.uid && !blocked(uid) && cleanBlend(users[uid].blend).length).map(uid => {
    const p = users[uid], v = vec(cleanBlend(p.blend));
    return { uid, p, overlap: ORDER.reduce((s, k) => s + Math.min(mv[k] || 0, v[k] || 0), 0), covers: needs.filter(k => v[k]), cover: needs.reduce((s, k) => s + (v[k] || 0), 0) };
  });
  if ($("peopleNear").checked) people = people.filter(x => myCity && norm(x.p.city) === myCity);
  if (peopleFilter === "gap") { $("peopleLead").textContent = "People whose blend has what your " + A[blend[0].k].n + " side needs: " + needs.map(k => A[k].n).join(" or ") + "."; people = people.filter(x => x.covers.length).sort((a, b) => b.cover - a.cover); }
  else if (peopleFilter === "different") { $("peopleLead").textContent = "People who share the least with you. Good for filling the roles you can't."; people.sort((a, b) => a.overlap - b.overlap); }
  else { $("peopleLead").textContent = "People who share the most of your blend."; people.sort((a, b) => b.overlap - a.overlap); }
  if (!people.length) { list.append(emptyBox($("peopleNear").checked ? "Nobody in your city yet" : "Nobody here yet", "People show up once they sign up and take the quiz. Share the link with the people you want in your party.")); return; }

  const myQuests = visibleQuests().filter(q => q.owner === user.uid);
  people.slice(0, 100).forEach(x => {
    const d = el("div", "item"), head = el("div", "row");
    head.append(el("h3", "grow", nameOf(x.uid)), el("span", "match", x.overlap + "% shared"));
    d.append(head);
    if (x.p.city) d.append(el("p", "note", x.p.city));
    const mini = el("div", "blendbar mini"); bar(mini, cleanBlend(x.p.blend));
    const chips = el("div", "chips"); cleanBlend(x.p.blend).forEach(o => chips.append(chip(o.k, false, " " + o.pct + "%")));
    d.append(mini, chips);
    if (x.covers.length) d.append(el("p", "note", "Covers your gap: " + x.covers.map(k => A[k].n).join(", ") + "."));
    if (x.p.about) d.append(el("p", null, x.p.about));

    const options = [];
    myQuests.forEach(q => {
      if (members.some(m => m.questId === q.id && m.uid === x.uid) || invitesBy.some(iv => iv.qid === q.id && iv.uid === x.uid)) return;
      const v = vec(cleanBlend(x.p.blend));
      const k = partyOf(q).roles.filter(r => !r.who && v[r.k]).sort((a, b) => v[b.k] - v[a.k])[0];
      if (k) options.push({ q, k: k.k });
    });
    const actions = el("div", "row");
    if (options.length) {
      if (openInvite.has(x.uid)) {
        const s = el("div", "sub");
        options.forEach(o => s.append(btn("Invite as " + A[o.k].n + " to " + o.q.title, "ghost small", async () => { openInvite.delete(x.uid); await run(B.invite(o.q.id, x.uid, user.uid, o.k), "Invite sent."); renderShared(); })));
        s.append(btn("Cancel", "link", () => { openInvite.delete(x.uid); renderShared(); }));
        d.append(s);
      } else actions.append(btn("Invite to a quest", "small", () => { openInvite.add(x.uid); renderShared(); }));
    }
    const bkey = "block:" + x.uid;
    actions.append(btn(armed.has(bkey) ? "Tap again to block" : "Block", "link", async () => {
      if (!armed.has(bkey)) { armed.add(bkey); renderShared(); return; }
      armed.delete(bkey);
      priv = { ...priv, blocked: (priv.blocked || []).concat(x.uid) };
      await run(B.savePrivate(user.uid, priv), nameOf(x.uid) + " is blocked. You will no longer see them.");
      renderShared();
    }));
    actions.append(reportControl("user", x.uid, x.uid));
    d.append(actions);
    list.append(d);
  });
}

/* ---------- contacts: shared only inside a party ---------- */
function syncContacts() {
  if (!ready()) return;
  const want = new Set(visibleQuests().filter(inParty).map(q => q.id));
  Object.keys(contactSubs).forEach(qid => { if (!want.has(qid)) { contactSubs[qid](); delete contactSubs[qid]; delete contacts[qid]; } });
  want.forEach(qid => {
    if (contactSubs[qid]) return;
    contactSubs[qid] = B.watchContacts(qid, list => {
      contacts[qid] = list;
      const mineC = list.find(c => c.id === user.uid);
      if (priv.contact && (!mineC || mineC.text !== priv.contact)) B.setContact(qid, user.uid, priv.contact).catch(() => {});
      renderQuests();
    }, () => { if (contactSubs[qid]) { contactSubs[qid](); delete contactSubs[qid]; } });
  });
}

/* ---------- account flow ---------- */
function stopWatching() { unsubs.forEach(u => u && u()); unsubs = []; Object.values(contactSubs).forEach(u => u()); contactSubs = {}; contacts = {}; }
function startWatching() {
  const err = what => e => { console.error(e); toast("Could not load " + what + ". Check your connection and refresh."); };
  unsubs.push(B.watchUsers(list => { users = {}; list.forEach(u => { users[u.id] = { nick: str(u.nick, 40), city: str(u.city, 60), about: str(u.about, 280), blend: cleanBlend(u.blend) }; }); renderShared(); }, err("people")));
  unsubs.push(B.watchQuests(list => { quests = list.map(q => ({ id: q.id, owner: q.owner, type: q.type, title: str(q.title, 80), desc: str(q.desc, 400), mode: q.mode === "inperson" ? "inperson" : "online", city: str(q.city, 60), ownerRole: A[q.ownerRole] ? q.ownerRole : "", at: +q.at || 0 })); syncContacts(); renderShared(); }, err("quests")));
  unsubs.push(B.watchMembers(list => { members = list.filter(m => A[m.role]); syncContacts(); renderShared(); }, err("parties")));
  unsubs.push(B.watchInvitesTo(user.uid, list => { invitesTo = list; renderShared(); }, err("invites")));
  unsubs.push(B.watchInvitesBy(user.uid, list => { invitesBy = list; renderShared(); }, err("invites")));
}
async function onUser(u) {
  stopWatching();
  user = u; me = null; priv = { contact: "", blocked: [] }; formFilled = false;
  users = {}; quests = []; members = []; invitesTo = []; invitesBy = [];
  $("whoAmI").textContent = u ? (u.email || u.name || "Signed in") : "";
  $("signOutBtn").hidden = !u;
  if (u) {
    try {
      const [p, pv] = await Promise.all([B.getProfile(u.uid), B.getPrivate(u.uid)]);
      if (p) me = { nick: str(p.nick, 40), city: str(p.city, 60), about: str(p.about, 280), blend: cleanBlend(p.blend), adult: true, at: +p.at || 0 };
      if (pv) priv = { contact: str(pv.contact, 120), blocked: Array.isArray(pv.blocked) ? pv.blocked.slice(0, 500) : [] };
      if (me && S.done && !me.blend.length) { me.blend = scoreBlend(); B.saveProfile(u.uid, me).catch(() => {}); }
    } catch (e) { console.error(e); toast(friendly(e)); }
    fillProfileForm();
    startWatching();
    if (me) startPush();
  }
  renderAll();
}
function startPush() {
  if (!B.isNative || !user) return;
  B.enablePush(user.uid, () => showTab("quests")).catch(e => console.error(e));
}

async function saveProfile(e) {
  e.preventDefault();
  const st = $("profileStatus"); st.className = "note";
  const nick = $("fNick").value.trim().slice(0, 40);
  if (!nick) { st.className = "note warn"; st.textContent = "Add a name to show."; return; }
  if (!me && !$("fAdult").checked) { st.className = "note warn"; st.textContent = "Please confirm you are 18 or older."; return; }
  const next = { nick, city: $("fCity").value.trim().slice(0, 60), about: $("fAbout").value.trim().slice(0, 280), blend: myBlend(), adult: true, at: Date.now() };
  const contact = $("fContact").value.trim().slice(0, 120);
  st.textContent = "Saving...";
  try {
    await B.saveProfile(user.uid, next);
    priv = { ...priv, contact };
    await B.savePrivate(user.uid, priv);
    const wasNew = !me; me = next;
    st.textContent = "Saved.";
    Object.keys(contactSubs).forEach(qid => { if (contact) B.setContact(qid, user.uid, contact).catch(() => {}); else B.removeContact(qid, user.uid).catch(() => {}); });
    syncContacts();
    renderAll();
    if (wasNew) { toast("Welcome! Have a look at the Quests tab."); startPush(); }
  } catch (err) { console.error(err); st.className = "note warn"; st.textContent = friendly(err); }
}

async function deleteEverything() {
  const b = $("deleteBtn");
  if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Tap again to delete everything"; return; }
  b.disabled = true; b.textContent = "Deleting...";
  try {
    for (const q of quests.filter(q => q.owner === user.uid)) await deleteQuestFully(q);
    for (const m of members.filter(m => m.uid === user.uid)) { await B.removeContact(m.questId, user.uid).catch(() => {}); await B.removeMember(m.questId, user.uid).catch(() => {}); }
    for (const iv of invitesTo) await B.removeInvite(iv.qid, user.uid).catch(() => {});
    await B.deletePrivate(user.uid).catch(() => {});
    await B.deletePush(user.uid).catch(() => {});
    await B.deleteProfile(user.uid);
    try { await B.deleteAccount(); } catch (e) { await B.signOut(); }
    toast("Your profile was deleted.");
  } catch (e) { console.error(e); toast(friendly(e)); b.disabled = false; b.dataset.armed = ""; b.textContent = "Delete everything"; }
}

/* ---------- wiring ---------- */
function badge() {
  if (!ready()) { $("questBadge").hidden = true; return; }
  const mineIds = new Set(quests.filter(q => q.owner === user.uid).map(q => q.id));
  const n = members.filter(m => mineIds.has(m.questId) && m.status === "requested" && !blocked(m.uid)).length
    + invitesTo.filter(iv => quests.some(q => q.id === iv.qid) && !members.some(m => m.questId === iv.qid && m.uid === user.uid)).length;
  $("questBadge").hidden = !n; $("questBadge").textContent = n;
}
function renderShared() { badge(); if (tab === "quests") renderQuests(); if (tab === "people") renderPeople(); }
function renderAll() { renderYou(); if (ready()) fillQuestRoleOptions(); renderShared(); }
function showTab(t) {
  tab = ["you", "quests", "people"].includes(t) ? t : "you";
  ["you", "quests", "people"].forEach(n => { $(n).hidden = n !== tab; $("tab-" + n).setAttribute("aria-selected", n === tab ? "true" : "false"); });
  try { history.replaceState(null, "", "#" + tab); } catch (e) {}
  renderAll(); window.scrollTo(0, 0);
}

document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
document.querySelectorAll("#questFilters .pill").forEach(b => b.addEventListener("click", () => { questFilter = b.dataset.f; renderQuests(); }));
document.querySelectorAll("#peopleFilters .pill").forEach(b => b.addEventListener("click", () => { peopleFilter = b.dataset.f; renderPeople(); }));
$("peopleNear").addEventListener("change", renderPeople);
$("startBtn").addEventListener("click", () => { quizOpen = true; renderYou(); window.scrollTo(0, 0); });
$("nextBtn").addEventListener("click", advance);
$("skipBtn").addEventListener("click", () => { S.picks[S.i] = []; advance(); });
$("backBtn").addEventListener("click", () => { if (S.i > 0) { S.i--; saveLocal(); renderQ(); } });
$("retakeBtn").addEventListener("click", () => { S = fresh(); saveLocal(); quizOpen = true; renderYou(); window.scrollTo(0, 0); });
$("profileForm").addEventListener("submit", saveProfile);
$("deleteBtn").addEventListener("click", deleteEverything);
$("signOutBtn").addEventListener("click", () => run((async () => { if (user) await B.disablePush(user.uid); await B.signOut(); })(), "Signed out."));

const authStatus = m => { $("authStatus").textContent = m; };
const creds = () => [$("email").value.trim(), $("password").value];
$("googleBtn").addEventListener("click", async () => { authStatus(""); try { await B.signInGoogle(); } catch (e) { authStatus(friendly(e)); } });
$("emailForm").addEventListener("submit", async e => { e.preventDefault(); authStatus("Signing in..."); try { await B.signInEmail(...creds()); authStatus(""); } catch (err) { authStatus(friendly(err)); } });
$("signUpEmailBtn").addEventListener("click", async () => {
  const [em, pw] = creds();
  if (!em || pw.length < 6) { authStatus("Enter an email and a password of at least 6 characters."); return; }
  authStatus("Creating your account..."); try { await B.signUpEmail(em, pw); authStatus(""); } catch (err) { authStatus(friendly(err)); }
});
$("resetBtn").addEventListener("click", async () => {
  const em = $("email").value.trim();
  if (!em) { authStatus("Type your email above first."); return; }
  try { await B.resetPassword(em); authStatus("Check your inbox for a link to reset your password."); } catch (err) { authStatus(friendly(err)); }
});

QUESTS.forEach((q, i) => { const o = el("option", null, q[0]); o.value = i; $("qType").append(o); });
$("qType").addEventListener("change", fillQuestRoleOptions);
$("qMode").addEventListener("change", () => { $("qCityField").hidden = $("qMode").value !== "inperson"; if (!$("qCity").value && me) $("qCity").value = me.city || ""; });
$("questForm").addEventListener("submit", async e => {
  e.preventDefault(); if (!ready()) return;
  const st = $("questStatus"); st.className = "note";
  const title = $("qTitle").value.trim().slice(0, 80);
  if (!title) { st.className = "note warn"; st.textContent = "Give the quest a title."; return; }
  if (quests.filter(q => q.owner === user.uid).length >= 20) { st.className = "note warn"; st.textContent = "You have 20 quests posted. Delete one before posting another."; return; }
  const mode = $("qMode").value;
  const data = { owner: user.uid, type: +$("qType").value, title, desc: $("qDesc").value.trim().slice(0, 400), mode, city: mode === "inperson" ? $("qCity").value.trim().slice(0, 60) : "", ownerRole: $("qRole").value, at: Date.now() };
  st.textContent = "Posting...";
  try {
    const id = await B.addQuest(data);
    if (priv.contact) B.setContact(id, user.uid, priv.contact).catch(() => {});
    $("questForm").reset(); $("qCityField").hidden = true; fillQuestRoleOptions();
    st.textContent = "Posted."; $("postBox").open = false; questFilter = "mine"; renderQuests();
  } catch (err) { console.error(err); st.className = "note warn"; st.textContent = friendly(err); }
});

ORDER.forEach(k => $("allChips").append(chip(k)));
// The iPhone app signs in with email only.
if (B.isNative) { $("googleBtn").hidden = true; $("emailDivider").hidden = true; }
showTab((location.hash || "").slice(1));

(async () => {
  try { configured = (await B.init()).configured; }
  catch (e) { console.error(e); configured = false; toast("Could not reach the database. Only the quiz works right now."); }
  $("setupNote").hidden = configured;
  if (configured) B.onAuth(onUser); else renderAll();
})();
