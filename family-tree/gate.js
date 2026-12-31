/* Fetches the encrypted payload, derives a key from the passphrase with
   PBKDF2-SHA256, and decrypts with AES-256-GCM. A wrong passphrase fails the
   GCM authentication tag, so there is no separate password check to bypass:
   without the passphrase the server's copy is noise. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const KEY = "ft.pass";
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function decrypt(pw, blob) {
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: b64(blob.salt), iterations: blob.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64(blob.iv) }, key, b64(blob.ct));
    return JSON.parse(new TextDecoder().decode(plain));
  }

  function boot(files) {
    const style = document.createElement("style");
    style.textContent = files["style.css"];
    document.head.appendChild(style);
    if (files["title.txt"]) document.title = files["title.txt"];
    $("#app").innerHTML = files["content.html"];
    document.body.classList.add("unlocked");
    const s = document.createElement("script");
    s.textContent = files["data.js"] + "\n;\n" + files["app.js"];
    document.body.appendChild(s);
  }

  let blob = null;
  const msg = (t, bad) => { const m = $("#msg"); m.textContent = t; m.classList.toggle("bad", !!bad); };

  async function payload() {
    if (blob) return blob;
    const r = await fetch("payload.json?v=2", { cache: "no-cache" });
    if (!r.ok) throw new Error("payload " + r.status);
    blob = await r.json();
    return blob;
  }

  async function attempt(pw, remember, quiet) {
    const go = $("#go");
    go.disabled = true;
    msg("Decrypting\u2026");
    try {
      const files = await decrypt(pw, await payload());
      if (remember) { try { localStorage.setItem(KEY, pw); } catch (e) {} }
      boot(files);
    } catch (e) {
      try { localStorage.removeItem(KEY); } catch (e2) {}
      go.disabled = false;
      if (!quiet) msg(e && e.message && e.message.indexOf("payload") === 0
        ? "Could not load the page data. Try again."
        : "That passphrase did not work.", true);
      else msg("");
      $("#pw").value = "";
      $("#pw").focus();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.crypto || !crypto.subtle) {
      msg("This browser cannot decrypt the page. Try a current browser over https.", true);
      return;
    }
    $("#lock").addEventListener("submit", function (e) {
      e.preventDefault();
      attempt($("#pw").value, $("#remember").checked, false);
    });
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved) { $("#remember").checked = true; attempt(saved, true, true); }
    else $("#pw").focus();
  });
})();
