// The text of each notification. Kept separate so it can be tested without Firebase.
const roleName = k => (typeof k === "string" && k ? k[0].toUpperCase() + k.slice(1) : "a member");

function buildMessage(kind, { actor, quest, role }) {
  const who = actor || "Someone";
  const title = quest || "your quest";
  const r = roleName(role);
  switch (kind) {
    case "request": return { title: "New request", body: `${who} wants to join "${title}" as the ${r}.` };
    case "joined": return { title: "New party member", body: `${who} joined "${title}" as the ${r}.` };
    case "accepted": return { title: "You're in!", body: `${who} accepted you as the ${r} in "${title}".` };
    case "invite": return { title: "You're invited", body: `${who} would like you as the ${r} in "${title}".` };
    default: return null;
  }
}

module.exports = { buildMessage, roleName };
