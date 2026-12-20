# Updating Prototypes

The site publishes an encrypted catalog and encrypted media. Always keep the
originals and password in a private directory outside the site repository.
Back them up securely. The website cannot recover a lost password.

Use Node.js 22 or later. The private directory contains three items.

- `catalog.html` holds the bilingual game cards. Copy an existing card to
  preserve the gallery and video controls.
- `media/` contains the original WebP, JPEG and MP4 files. Use relative
  paths in `data-file`, `data-poster` and `data-full`. Polish variants can use
  `data-file-pl` and `data-poster-pl`.
- `Haslo.txt` contains a randomly generated, high-entropy password. Send
  it only to intended viewers via a private channel.

From the website root run

```sh
node _tools/package-prototypes.mjs /path/to/private-directory
```

Commit all changes under `vault/` together. Check the gate with both a wrong
and a correct password, and test the gallery and videos in both languages.
The deployment consists of static files. The browser decrypts the catalog
locally and keeps the key in memory until the viewer locks or leaves the tab.

Anyone with the password can save the content. Changing the password and
repackaging only protects the new version. Past commits, downloaded copies and
cached releases can remain available.
