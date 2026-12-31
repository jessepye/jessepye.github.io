#!/usr/bin/env node
/* Pack the family tree into an encrypted payload, or unpack it again.
 *
 *   node build.js pack   "your passphrase"    src/ -> payload.json
 *   node build.js unpack "your passphrase"    payload.json -> src/
 *
 * payload.json is the only copy that gets committed, so it is also the backup:
 * unpack restores every source file. AES-256-GCM, key from PBKDF2-SHA256.
 */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ITER = 600000, DIR = path.join(__dirname, "src");
const PARTS = ["content.html", "style.css", "data.js", "app.js", "title.txt", "NOTES.md"];

const key = (pw, salt) => crypto.pbkdf2Sync(pw, salt, ITER, 32, "sha256");

function pack(pw) {
  const payload = {};
  for (const f of PARTS) payload[f] = fs.readFileSync(path.join(DIR, f), "utf8");
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(pw, salt), iv);
  const ct = Buffer.concat([c.update(JSON.stringify(payload), "utf8"), c.final(), c.getAuthTag()]);
  fs.writeFileSync(path.join(__dirname, "payload.json"), JSON.stringify({
    v: 1, kdf: "PBKDF2-SHA256", iter: ITER, cipher: "AES-256-GCM",
    salt: salt.toString("base64"), iv: iv.toString("base64"), ct: ct.toString("base64")
  }));
  console.log(`packed ${PARTS.length} files -> payload.json (${ct.length} bytes of ciphertext)`);
}

function unpack(pw) {
  const b = JSON.parse(fs.readFileSync(path.join(__dirname, "payload.json"), "utf8"));
  const salt = Buffer.from(b.salt, "base64"), iv = Buffer.from(b.iv, "base64");
  const raw = Buffer.from(b.ct, "base64");
  const d = crypto.createDecipheriv("aes-256-gcm", key(pw, salt), iv);
  d.setAuthTag(raw.subarray(raw.length - 16));
  let out;
  try {
    out = Buffer.concat([d.update(raw.subarray(0, raw.length - 16)), d.final()]).toString("utf8");
  } catch { console.error("wrong passphrase"); process.exit(1); }
  fs.mkdirSync(DIR, { recursive: true });
  const files = JSON.parse(out);
  for (const f in files) fs.writeFileSync(path.join(DIR, f), files[f]);
  console.log("unpacked ->", Object.keys(files).join(", "));
}

const [, , cmd, pw] = process.argv;
if (!pw || !["pack", "unpack"].includes(cmd)) {
  console.error('usage: node build.js pack|unpack "passphrase"'); process.exit(2);
}
(cmd === "pack" ? pack : unpack)(pw);
