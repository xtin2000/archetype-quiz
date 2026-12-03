// Copies the web app into www/, the folder the iPhone app is built from.
import { cpSync, mkdirSync, rmSync } from "node:fs";

const files = ["index.html", "privacy.html", "app.js", "data.js", "backend.js", "firebase-config.js", "manifest.json", "sw.js", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
rmSync("www", { recursive: true, force: true });
mkdirSync("www");
for (const f of files) cpSync(f, "www/" + f);
console.log("Copied " + files.length + " files to www/");
