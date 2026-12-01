# Better Portal DVHE

A personal, unofficial reskin of the De Vinci student portal (my.devinci.fr), as a browser extension. It isn't made or endorsed by De Vinci Higher Education.

[Version française](README.fr.md) · Full documentation: [extension/README.md](extension/README.md)

## Install

Download the latest version from the **[Releases](https://github.com/WooDPlank06/better-portal-dvhe/releases/latest)** page.

| Browser | How to install | How it updates |
|---|---|---|
| **Chrome, Edge, Brave, Opera, Vivaldi, Arc** on Mac, with Homebrew | `brew install WooDPlank06/better-portal/better-portal-dvhe`, then `better-portal-dvhe setup` (see below) | By itself, with `better-portal-dvhe autoupdate on` |
| **Chrome, Edge, Brave, Opera, Vivaldi, Arc** without Homebrew | Unzip `Better-Portal-DVHE-Alpha.zip`, then the `-chrome` zip inside it, and load that folder: `chrome://extensions` → *Developer mode* → *Load unpacked* | The extension tells you when a new version is out and downloads it; the updater in its folder installs it |
| **Firefox, Zen** | Open `Better-Portal-DVHE-Alpha-firefox-signed.xpi` from the release (signed by Mozilla) | By itself (Firefox checks this repository) |
| **Safari** | Load the Chrome build, then run `Make Safari app.command` in its folder (needs Xcode) | Update the folder, then run the script again |

### With Homebrew (Mac)

```bash
brew install WooDPlank06/better-portal/better-portal-dvhe
```

Then tell it which folder your browser uses:

- **You already use the extension:** give its current folder, so all your data stays (settings, AI summaries, events, game save):
  ```bash
  better-portal-dvhe setup "/path/to/your/extension/folder"
  ```
  (On `chrome://extensions`, *Details* shows the folder next to *Loaded from*.)
- **New install:** `better-portal-dvhe setup` makes a folder in *Application Support* and tells you how to load it once.

Then, to update with no action at all:

```bash
better-portal-dvhe autoupdate on      # every Monday at 9:07; 'better-portal-dvhe update' any time for sooner
```

Other commands: `better-portal-dvhe update` (now), `better-portal-dvhe status`, `better-portal-dvhe autoupdate off`. After a plain `brew upgrade`, run `better-portal-dvhe sync`.

**Don't remove the extension from your browser to update it**: that deletes its data.

## Security and privacy

- Every build is signed with the developer's private key, which never leaves the developer's computer. Homebrew, the update scripts and the release tool all check that signature before installing anything: a build changed by someone else is refused.
- Once a week the extension downloads [`latest.json`](latest.json) from this repository to see whether there's a new version (you can turn this off in *Settings → Update the extension*). Nothing about you is sent; GitHub sees your IP address, as with any website.
- Your portal data stays in your browser.

## Licence

Better Portal DVHE's own code is under the [MIT License](LICENSE). It includes third-party components under their own licences (WebLLM and Apache TVM under Apache 2.0, the Inter and Space Grotesk fonts under the SIL Open Font License, and a few small libraries): see [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt). The licence doesn't cover the De Vinci name or logos, which belong to De Vinci Higher Education.

## For the developer: publishing a version

1. Put the new `Better-Portal-DVHE-Alpha.zip` (and optionally the game files and `release-notes.md` / `release-notes.fr.md`) in `~/Downloads`.
2. Optional, for Firefox: `tools/sign-firefox.sh` (needs Mozilla API keys, see the script).
3. `tools/release.sh`: checks the signatures, creates the GitHub release, updates `latest.json`, `firefox-updates.json` and the Homebrew formula, and pushes both repositories.

Needs the GitHub CLI (`brew install gh`, `gh auth login`) and the tap cloned next to this repository (`../homebrew-better-portal`).
