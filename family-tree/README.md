# Encrypted static page

The host only ever holds ciphertext. `payload.json` is AES-256-GCM over a key
derived from a passphrase with PBKDF2-SHA256 at 600,000 iterations. The browser
fetches it and decrypts in place. A wrong passphrase fails the GCM
authentication tag, so there is no `if (password == …)` check anywhere to skip:
without the passphrase the served file is noise.

## Files

| File | Public? | What it is |
| --- | --- | --- |
| `index.html`, `gate.css`, `gate.js` | yes | The lock screen. Names nothing and nobody. |
| `payload.json` | yes, but encrypted | The whole page: title, content, styles, data, app, notes. |
| `src/` | **no — gitignored** | The plaintext sources. |

## Working on it

```sh
node build.js unpack "your passphrase"   # payload.json -> src/
# edit src/
node build.js pack   "your passphrase"   # src/ -> payload.json
git add payload.json && git commit -m "Update" && git push
```

`src/` is gitignored deliberately: committing it would put the plaintext back on
the public internet, and so would describing its contents in this file. Keep
notes in `src/NOTES.md`, which is carried inside the payload.

`payload.json` is the durable copy — `unpack` restores every source file from
it, so nothing is lost by not committing `src/`. To change the passphrase,
unpack with the old one and pack with the new one.

## What this does and does not protect

It protects the contents from anyone who finds the URL. It is real encryption,
not a hidden `<div>`.

It does not protect against a guessable passphrase. The ciphertext is public, so
an attacker can try passphrases offline as fast as their hardware allows. The
600,000 PBKDF2 iterations make each guess expensive, and a five-random-word
passphrase is far out of reach of that attack. Replace it with something short
and memorable and that stops being true.

Anyone given the passphrase can also save a copy of the decrypted page. This is
a lock on a door, not a leash on the contents.

Git history is public too. If plaintext is ever committed by accident, a later
commit removing it does not help — the old commit stays readable.
