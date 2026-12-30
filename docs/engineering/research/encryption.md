# Local data encryption — design and threat model

Status: **Decided — AES-GCM encryption on by default with a non-extractable WebCrypto `CryptoKey` in IndexedDB, as a limited additional safeguard.** Implementation is a dedicated slice after the first working vertical slice. Complements [form-factor.md](form-factor.md) and the `IInformationStore` port in [architecture.md](../architecture.md).

## Threat model

1. **Primary protection — browser extension origin isolation.** Our extension has its own origin (`chrome-extension://<extension-id>`), so ordinary websites and unrelated extensions cannot directly access stored applicant information in our IndexedDB. We never sync user data or send it anywhere ourselves (the sole exception is the opt-in, redacted error reporter).
2. **Additional protection — AES-GCM encryption and non-extractable `CryptoKey`s.** Encryption reduces exposure through ordinary application-level access and prevents straightforward key export: code in our origin sees ciphertext plus an opaque key handle, never raw key bytes. **This is a limited additional safeguard, not strong protection against someone inspecting the profile** — the key is persisted alongside the data and can be invoked from our extension's origin.
3. **Out of scope — operating system and profile access.** We do not claim to protect against a compromised OS, malicious software operating with sufficient user privileges, or an attacker with access to the browser profile. If someone owns the machine or the active OS account, AutoApply is unlikely to be their most valuable target.

The out-of-scope category covers less dramatic but realistic scenarios too:

- Someone copies the browser profile from a computer they can access.
- A device is shared between users under the same OS account.
- A backup or disk image exposes the browser profile.
- Malware obtains access to the user's files without full administrative privileges.

We deliberately **do not** introduce passphrase-based encryption to address these. It would add unlock flows, key management, recovery problems, and usability friction for a threat model outside the product's scope. Passphrase-derived and OS-backed options remain noted under [Alternatives not chosen](#alternatives-not-chosen) if priorities ever change.

## Context: where the data lives, and why encrypt it

AutoApply is local-first: there is no hosted backend, so everything the user enters — profile values, resumes, supporting documents, tailored answers, application records, and receipts — lives in **our extension's IndexedDB**, stored as LevelDB files inside the user's Chrome profile folder. Chrome does not encrypt extension IndexedDB with the OS credential store the way it protects saved passwords.

Given the threat model above, encryption is an extra layer for reducing ordinary application-level exposure, not a defense against profile or device compromise. People routinely store resumes unencrypted in Downloads folders, email, and cloud drives, so the baseline is already local-only files. Because this design needs no passphrase, no key setup, and no native executable, it can be **on by default** with zero user friction.

## The design

Encryption happens entirely inside the `IInformationStore` adapter boundary. The Orchestrator and UI still work with ordinary TypeScript objects; crypto is invisible to them.

1. **Create one key, once.** On first run, generate a 256-bit AES-GCM key with `extractable: false`:

   ```ts
   const key = await crypto.subtle.generateKey(
     { name: 'AES-GCM', length: 256 },
     false,                        // extractable: false — raw bytes can never be exported
     ['encrypt', 'decrypt']
   );
   await db.put('keys', key, 'v1'); // stored directly in IndexedDB via structured cloning
   ```

   A `CryptoKey` is structured-cloneable, so IndexedDB can store the key *object* as-is — no serialization to raw bytes in our code. (`chrome.storage.*` is JSON-only and cannot hold a `CryptoKey`, which is why the key belongs in IndexedDB.) Calling `crypto.subtle.exportKey()` on it throws.

2. **Encrypt every user record with a fresh random IV.** AES-GCM requires that a (key, IV) pair is never reused, so every write generates a new 12-byte IV via `crypto.getRandomValues()`, encrypts the serialized payload, and stores `{ iv, ciphertext }` alongside only opaque non-secret metadata (`id`, `updatedAt`, `schemaVersion`). Document Blobs are encrypted as bytes and rebuilt on read. **All user info is encrypted** — profile values and key names, document bytes and names/types/metadata, settings, secrets (including the LLM API key), and later application records — so only opaque ids, IVs, timestamps, schema versions, and the non-extractable `CryptoKey` handle remain in plaintext. The LLM API key is stored as an encrypted secret in IndexedDB (not in plaintext `chrome.storage.local`) and decrypted in memory only when calling the AI provider.

3. **Default-on, invisible to the core.** `EncryptedDexieStoreAdapter` is the default `IInformationStore` implementation: every record is encrypted from the first write, with no setting, unlock step, or migration to manage. The Orchestrator's port contract does not change.

## How `crypto.subtle.decrypt()` works — and why knowing the function doesn't "crack" it

`crypto.subtle.decrypt()` is the browser's WebCrypto API for reversing AES-GCM encryption:

```ts
const key = await db.get('keys', 'v1');          // opaque CryptoKey handle from our IndexedDB
const plain = await crypto.subtle.decrypt(
  { name: 'AES-GCM', iv: record.iv },            // algorithm + the per-record nonce
  key,                                           // the specific key object
  record.ciphertext                              // encrypted bytes
);
```

The browser uses the key and IV to recover the plaintext bytes and verify AES-GCM's authentication tag (if the ciphertext was tampered with, decryption fails). The same key encrypts and decrypts — AES-GCM is symmetric.

**"If someone knows how `decrypt()` works, couldn't they crack it?"** No — this is standard cryptography (Kerckhoffs's principle: the algorithm is public; only the key is secret):

- Knowing the function name, its source code, or even reading this document gives an attacker **no key**. There is no password or derivation from anything guessable; the key is 256 random bits (2^256 possibilities), so brute-forcing it is infeasible.
- `decrypt()` is not a backdoor or a universal unlock. It **requires the actual `CryptoKey` object** for that data, held by code running in the extension's origin. Random ciphertext plus knowledge of the API is useless without it.
- The key's raw bytes never materialize in JavaScript, so our logs, error reporter, a variable dump, or an XSS payload cannot copy the key out.

**The boundary is origin access, not cryptographic strength.** Any code running inside `chrome-extension://<extension-id>` — our own extension tab/background worker, or a script injected into our UI — can fetch the key handle from IndexedDB and ask `decrypt()` to read the data. An attacker cannot *extract* the key, but can *use* it as an oracle. That is why origin isolation is the primary protection, why encryption is only an additional safeguard, and why this design is not "zero-knowledge":

| Actor | Position in the threat model |
| --- | --- |
| Employer website / other extension | **Primary protection** — different origins cannot open our IndexedDB or use our key |
| Our app's code (or XSS in our UI) | **Additional protection** — can encrypt/decrypt via the handle, but cannot export the raw key bytes |
| Someone inspecting the Chrome profile files | **Out of scope** — sees ciphertext and an opaque serialized key object, not plaintext or readable key bytes; still a limited safeguard only |
| Someone with the full Chrome profile + AutoApply installed | **Out of scope** — can load the extension in that origin and invoke the stored key to decrypt |
| Malware or another process with the user's privileges | **Out of scope** — can read browser memory, keystrokes, or profile files |

In short: the key is stored locally in our extension's IndexedDB; origin isolation keeps other websites, unrelated extensions, and our error reporter away from it; our app calls WebCrypto with the opaque key handle to decrypt user info without ever seeing the key's raw value. Encryption adds a limited extra layer against ordinary application-level exposure — it does not protect the profile from someone with access to the machine or browser profile.

## Why this is the standard pattern, and what it doesn't claim

This is the documented browser pattern for encrypting local data without a user-held secret: Google Chrome's WebCrypto guidance recommends persisting non-extractable `CryptoKey` objects in IndexedDB via structured cloning, and OWASP treats `extractable: false` as expected practice for browser-stored keys. AES-GCM with per-record random IVs and a 256-bit key is standard, with no custom cryptography.

OWASP also states the limit explicitly: *"A non-extractable `CryptoKey` restricts Web Crypto export operations, but does not guarantee protection of persisted keys from device access or prevent hostile scripts from using [them]."* We describe this honestly as a **limited additional safeguard** against ordinary application-level access and straightforward key export — never as strong protection against profile inspection, zero-knowledge, or password-manager-grade security.

## Alternatives not chosen

| Option | Trade-off | Decision |
| --- | --- | --- |
| **No encryption** | Zero friction, but data sits in plaintext profile files | Not chosen — encryption has no user-facing cost here |
| **Passphrase-derived key in side-panel memory** (PBKDF2 → non-extractable key, re-derived on a configurable timeout; no key on disk) | Protects against full-profile access, but adds unlock flows, key management, recovery problems, and usability friction | Not chosen — solving an out-of-scope threat |
| **Tiny native-messaging companion** (Windows DPAPI / OS keychain wrapping the key; a small `.exe` + registry/plist entry, no signing needed for personal use) | No passphrase and no browser-side stored key, but adds a second native artifact and OS-specific install step | Not chosen — solving an out-of-scope threat |
| **Key in `chrome.storage.local`** | Stored in plaintext JSON — obfuscation, not encryption | Rejected |
