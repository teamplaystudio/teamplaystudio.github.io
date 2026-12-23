# Updating Prototypes

The site publishes an encrypted catalog and encrypted media. Always keep the
originals and password in a private directory outside the site repository.
Back them up securely. The website cannot recover a lost password.

Use Node.js 22 or later. The private directory contains the following items.

- `catalog.html` holds the bilingual game cards. Copy an existing card to
  preserve the gallery and download controls. A game without a video
  can use a still image in the media column.
- `media/` contains the original WebP, JPEG, PNG and MP4 files. Use relative
  paths in `data-file`, `data-poster` and `data-full`. Polish variants can use
  `data-file-pl` and `data-poster-pl`.
- `Haslo.txt` contains the passphrase (at least 20 characters). Share it
  only with intended viewers via a private channel.
- For a playable browser prototype, store its separate 32-byte random key
  under `play/<slug>.key` as unpadded base64url. Use `<a data-play="<slug>"`
  in the private template after packaging the game in the site's `play/`
  folder. Anyone with the resulting game link can play that game and share
  it with someone else. The link gives no access to the rest of the catalog.

For an Android download, start the link in the private template with
`<a data-drive-id="FILE_ID"`, replacing the placeholder with the individual
Drive file ID. The packager adds a Google Drive download URL to the encrypted
catalog. Never commit the ID, a sharing URL or the APK to the website.
The website password protects the link in the catalog. Drive controls access
to the file independently. Anyone with a copy of a link shared for anonymous
viewing can download that file even after the website password changes.

From the website root run

```sh
node _tools/package-prototypes.mjs /path/to/private-directory
```

For additions with the same password, append `--reuse-media` to authenticate
and compare existing files and keep identical assets. Omit the option for a
fresh salt and complete repack, including after a passphrase change.

Commit all changes under `vault/` together. Check the gate with both a wrong
and a correct password, and test the gallery and videos in both languages.
The deployment consists of static files. The browser decrypts the catalog
locally and keeps the key in memory until the viewer locks or leaves the tab.

Anyone with the password can save the content. Changing the password and
repackaging only protects the new version. Past commits, downloaded copies and
cached releases can remain available.
