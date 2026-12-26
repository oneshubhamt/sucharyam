# How health data is protected

Part of Sucharyam's plan; start at [MASTER_PLAN.md](MASTER_PLAN.md). **Decided:** strong encryption of health data at rest and in transit, for patients and family alike; the exercise library and the app's other shared files do not need it (owner, 22 Dec 2026). **How,** below, is this session's design, corrected after an independent review set out to break it (22 Dec 2026). §3 and §4 are built.

## 1. In short

| Where the data is | Protected by | Built in |
|---|---|---|
| **In a file that leaves the phone** (the saved file, the study's export) | Encrypted before it leaves the app. The saved file opens with a code; the study's file opens only with the researcher's key. | S.2b |
| **On the phone** | The phone's own screen lock, above all. Beneath it, every record is encrypted in the app's storage. | **1.9**, before any real record is kept |
| **Between the phone and the web address** | HTTPS. Only the app's own files travel, and only towards the phone. The app makes no request to any other address by itself. | Already so |
| **Between a person's phones,** later | Encrypted on the phone before it leaves, with a key the storage provider never has. | With sync |

**For these users, losing the data is likelier than having it stolen** (a cleared browser, a broken or changed phone). So nothing here may make losing it more likely, and the saved file matters as much as the encryption.

## 2. What it protects against, and what it cannot

| If someone | Then |
|---|---|
| gets hold of a saved file or a study file (a lost memory stick, the wrong chat, a cloud folder) | they cannot read it |
| listens on the network | they learn that this phone opened the app, and nothing else. For the study's address, that by itself hints at taking part |
| finds the phone locked | the phone's own encryption holds. **A phone with no screen lock has no such protection** |
| copies the browser's storage from an open phone | **on Android they can read it:** the browser keeps the key in the same folder as the data. On an iPhone the key is itself locked away by the phone's Keychain |
| picks up the phone open, or knows its code | they see what the person sees |
| puts a harmful program on the phone | nothing in a web app can stop this |
| changes what the web address serves (a stolen Firebase or GitHub login) | the next version could read everything. Both accounts need two-step sign-in ([LEDGER](LEDGER.md), item 35); the study's address is deployed rarely and by hand |

**The honest sentence, for a consent form too:** files that leave the phone are strongly encrypted; on the phone, the records are protected by its screen lock, and anyone who can open the phone can read them.

**What encrypting on the phone is still worth:** no health record lies in readable form in the browser's files, in a phone maker's diagnostics or in a careless copy; an iPhone's storage is no use without its Keychain; and an app lock can be added later without converting anyone's data.

## 3. On the phone (built, package 1.9)

**What is encrypted.** The whole content of every record, fact and setting: its real kind, its time, its version stamp and the person's name included. The name is a record in the person's own database; the device's list of people holds only their random ids.

**One length for every answer.** Each content is padded to a multiple of 256 bytes: without that, the length alone tells "done" from "done, with pain". Padding alone is not enough, since an answer near a step could still spill over it, so a kind says what its longest answer is (`longest`), and every answer is padded to that one's length.

**What stays readable,** because the database or the app's own bookkeeping needs it:

| Readable | What it gives away |
|---|---|
| random ids, format numbers, and codes in place of the kind, the day and the occurrence (the first 12 bytes of an HMAC with a key of the person's own) | how many entries there are, which share a kind, and which of one kind share a day; never which day. **Which kind can be guessed:** a session has an occurrence and a measurement has none, and a study setup is longer than the rest. So it can be seen that a phone is a study's and how many sessions each unnamed day had, not what was answered |
| how long each stored content is, in steps of 256 bytes | that a long note is a long note |
| the names of settings, and how many people use the app here | harmless |
| when the databases were made, and how many saves there have been | that the app is used, and how much |
| this device's id | the type of phone and browser, and when the app was first opened |
| which people's records were set aside for others, and when | that a copy was brought back, or the app begun again |
| `light` or `dark` in `localStorage`, if the person chose one | that choice |

**The profile id is random.** It held the person's name and the moment it was made, and it is also the name of their database.

**How.** AES-256-GCM and HMAC-SHA-256 through the browser's own Web Crypto; no library (`source/domain/sealed.ts`, `source/data/sealing.ts`). A new random nonce for each write. Everything stored readable beside a content is bound to it, in one fixed form, so a content cannot be moved to another entry, store or day unnoticed. An entry that is changed, moved or not encrypted is held: never shown, never written over. Putting back a whole older entry, or removing one, is **not** detected, and an entry whose code is changed counts as removed (Copy diagnostics still counts it as held): whoever could do that could read everything already.

**The key.** One per person, made once, just before their database, and stored in the transaction that creates it, as two keys the browser will use but not hand to a script: one encrypts, one makes the codes. Beside them is a proof, the person's id encrypted with that key, so that a wrong key is noticed before anything is read or written. A key that is weaker, or that could be taken out, is refused like a wrong one.

- **If the database is there and its key is missing or does not work,** the app stops, changes nothing, and says so in words of its own ("The app can no longer unlock the saved data"). It never makes a new key for a database that exists. It offers, on the family's address, to bring back a saved copy, and everywhere to start again; what was there stays on the phone, untouched (S.2b). A study phone has nothing to restore, and is set up again. A key made by a newer version is not a lost one: the app then asks to be updated. This can really happen: an iPhone restored from a backup may bring the records without their key. *Not verified; tried on a real iPhone before the pilot.*

**The write path** ([DATA §2](DATA.md)). A database's transaction ends once anything else is waited for, and Web Crypto has to be waited for. So a command:

1. reads the change counter, then what it needs, and decrypts it;
2. decides;
3. encrypts what it will write, and works out the codes;
4. opens one transaction, checks that the counter and the key are as in step 1, and makes every write at once.

If the check fails, or a read finds that something moved, it starts again once, then refuses. It is still whole or not at all, and never over newer work. A command may therefore run twice, so it must keep nothing outside itself. The part that opens the write transaction (`source/data/commit.ts`) is handed finished bytes, never the key or a readable entry, so the order cannot be got wrong; and it refuses to store anything that is not sealed.

**Tested in Safari's engine above all:** Chromium forgives crypto inside a transaction, so its tests cannot show this mistake.

**No lock of the app's own, for now.** A lock by fingerprint or face was in the first draft. It is left out: it would be off for everyone this is being built for; it does not stop whoever knows the phone's code; and a lost passkey would lose the records. The format leaves room for it. If it is built, turning it on makes a new key and encrypts everything again. A short number is never offered: it looks like protection, and is guessed in seconds.

**Instead, the study's setup asks two things** of whoever hands the phone over: that the phone has a screen lock, and that the app was opened from its icon on the home screen. The phone is not handed over until both are answered yes; the second is answered by the app itself when it can tell. Neither answer is stored. (Safari clears the storage of a site not opened for seven days of use; an installed app is not treated so.)

**Why now:** no one's records exist yet, so nothing has to be converted.

## 4. Files that leave the phone (built, package S.2b)

**What the files have in common** (`source/domain/file-outline.ts`, `source/data/files/`). Each is a text file, `.txt`, since phones share those from a web page and not files of a kind of our own. It is one line of JSON with sorted names: which file it is and its format (`file`, `v`), what is needed to open it, a `nonce`, the encrypted content (`sealed`), and `sum`, the SHA-256 of all the rest. Bytes are in standard base64. Everything readable is bound to the content. The sum is there so that a damaged file is told from a wrong code before anyone types one; it protects from accidents, and the encryption from people. A file from a newer version says so and changes nothing.

**The saved file (family, not study patients,** whose export at each visit is their safety copy).

- Always encrypted; there is no plain version.
- **The app makes the code: 20 digits, in five groups of four,** the same on every keyboard and in every language. Codes people choose can be guessed; this one cannot in practice, stretched as below.
- **One code per person, not per file,** shown to write down at the first save, and shown again whenever asked behind the For family door. Whoever can open that can read the records anyway.
- **If the phone and the code are both lost, the file cannot be opened,** by anyone. The app says so at the first save.
- *Format:* `rounds` and `salt`, then as above: PBKDF2-SHA-256 at 600,000 rounds with a random salt for each file, then AES-256-GCM. Fewer rounds than that are refused, and so are more than ten million, which would only hang the phone. The file's name is only the app's name and the date.
- **The code is in the file's content too,** as one of the person's records, so whoever brings a copy back keeps the same code.

**The study's export.**

- Encrypted to the researcher's **public key,** which is part of the study's app. The patient types nothing, and nobody who gets the file can open it, the patient included.
- **Two keys can open it:** hers, and a spare kept sealed by her guide, if the guide agrees. If the only key were lost, the study's data would be too.
- **She opens it on her computer,** with a copy of the reader kept there, not from the web address, so a stolen login cannot reach her key. The reader is one HTML file (`npm run reader`), whose own policy lets it reach no network. It works in Chrome, Edge and Firefox, not in Safari, which gives a page opened from a file no encryption.
- **She makes her keys in the reader.** It gives a key file, locked like a saved copy with 20 digits of its own, and, once that is saved, one line for the app, the public key, which is no secret and goes into `release.config.ts`. The key is never stored by the browser, and never comes into this repository or any chat. Until there is a public key, the app says that the file cannot be made yet.
- **The reader distrusts the file:** its contents pass the same checks as stored records, and no cell of the spreadsheet can start a formula.
- **Mix-ups matter more than forgers.** Inside, beside the sessions and measurements themselves and what the plan asked for in each, are the study code, the phone's id, the random id of the patient's records on it, the export's number (how many times that phone has saved), the number of sessions, the first and last day, and how many entries the phone could not read. The operation's date is not in it. The phone and the reader both show an **eight-digit check number,** worked out from the sum, which she writes on the case record form. The reader warns when a code comes from two phones; when a code was corrected, or a phone was set up again; when dates and numbers disagree, as after a wrong clock; when answers of days that were already over have changed; and when something could not be read or is not known. It takes the last file of each patient's records, by its number, so that no answer is in the spreadsheet twice; one that was taken back and given again stands as it was last given.
- **Rehearsed before the first patient** ([LEDGER](LEDGER.md), item 37): a file from a real phone, opened with each of the two keys.
- **The spreadsheet itself is then hers to protect,** and is the likeliest leak of all. Her protocol says where it is kept.
- *Format:* a random key for the file, wrapped for each reader by HPKE's base mode (RFC 9180: P-256, HKDF-SHA-256, AES-256-GCM) and listed in `keys`, each with its key's `id`. No browser has HPKE, so it is written out over Web Crypto (`hpke.ts`), and held to the standard's own example by a test.

## 5. The app itself

- Everything is served from its own address over HTTPS, with a policy that lets it load nothing else ([BUILD §2](BUILD.md)). A test fails if that is loosened. A policy does not stop a link: **a calendar reminder on Android passes its text to Google** ([PLAN §11](PLAN.md)), so a reminder names the app and nothing about health, exercise or the study. **What it does give away:** that this account uses SwasthOS, at what time, and the day the reminders end, which is the day before the operation. Whether that is acceptable is asked in the [LEDGER](LEDGER.md), item 39.
- No analytics, no error reports sent out, no accounts. Copy diagnostics (its button comes with package 1.6) gives counts and formats, never content.
- One dependency (Temporal's fallback), pinned.
- A lost code or key is never answered with a back door.

## 6. What it does not need

The exercise library, figures, recordings, words, fonts and food tables are the same for everyone and are not encrypted (owner, 22 Dec 2026).

## 7. How it is proved

- Every byte in storage is searched for known content (a name, a study code, a day, a pain answer) in a browser test: none may be found.
- Every answer a session can hold gives the same stored length, and so do every measurement, every study setup and every name.
- A changed, swapped, moved or shortened entry is refused and held; an unencrypted one is refused.
- A missing key stops the app and changes nothing.
- A command that fails part-way, two tabs, and undo behave as they do today, in Chromium and in Safari's engine.
- Both kinds of file are opened by a second program (Node's own cryptography), so the format is what this page says and not only what the app does.
- A year of facts still opens quickly on a slowed phone ([BUILD §3](BUILD.md)). *Tried alone on 22 Dec 2026, outside the app:* 6,000 entries of 256 bytes decrypt in about 0.4 second in Chromium slowed six times (reading them from the database takes 0.3 second more, encrypted or not), one day's in 3 ms, and encrypting an entry takes about 0.1 ms. So the app opens on this week's entries, and reads everything only to make a file. The budget's own test comes with package 1.5. A real phone is still to be measured.

## 8. Still to be decided

| Question | Whose | Recommended |
|---|---|---|
| Who holds the spare study key? | The owner's sister and her guide | Her guide, sealed |
| What the consent form says about the phone | The owner's sister and her ethics committee | §2's honest sentence |

## 9. Sources

Read by the reviewer on 22 Dec 2026: [WebKit on storage](https://webkit.org/tracking-prevention/), [Web Cryptography's note on stored keys](https://w3c.github.io/webcrypto/#security-developers), [IndexedDB's transaction rules](https://w3c.github.io/IndexedDB/#transaction-lifecycle), [OWASP on stretching](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [NIST SP 800-38D](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38d.pdf), [RFC 9180](https://www.rfc-editor.org/rfc/rfc9180), [Apple on backups and keys](https://support.apple.com/guide/security/keybags-for-data-protection-sec6483d5760/web). That Chromium writes the key beside the data was seen in a test here, on a computer.
