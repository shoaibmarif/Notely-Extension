# Publishing Notely to Firefox Add-ons (AMO)

The Firefox version is built from the same code as the Chrome version. Only the manifest and the
side panel code differ; both are switched by `vite build --mode firefox`.

## 1. Build

```bash
npm ci
npm run package:firefox
# → dist-firefox/                          unpacked add-on
# → release/notely-firefox-<version>.zip   upload this
```

The version comes from `public/manifest.json`, shared with Chrome. Requires **Firefox 140+**.

## 2. Test

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and pick `dist-firefox/manifest.json`.
3. Check:

- [ ] popup, sidebar (`Alt+Shift+O`) and full tab open and show the same notes;
- [ ] right-click **Save selection / page / link** creates notes;
- [ ] `Alt+Shift+S` saves the selected text, and `Alt+Shift+Q` opens a quick note in the sidebar;
- [ ] Settings → Editor: the bubble and notification toggles show Firefox's permission prompt and work;
- [ ] Settings → Data: importing a backup works from the full tab **and** from the popup (Firefox may close the popup when the file picker opens);
- [ ] no errors in the add-on's **Inspect** console.

Temporary add-ons are removed when Firefox restarts.

## 3. Submit

1. Sign in to the [Add-on Developer Hub](https://addons.mozilla.org/developers/) and choose **Submit a New Add-on**.
2. Upload `release/notely-firefox-<version>.zip`.
3. When asked whether you use minifiers or bundlers, answer **yes** and upload the source code. Commit first, then run:

   ```bash
   git archive --format=zip -o release/notely-source.zip HEAD
   ```

4. Give reviewers these build steps: Node.js 20+, `npm ci`, `npm run build:firefox`, output in `dist-firefox/`.

> **The add-on ID is permanent.** `notely@shoaibmarif` is set in `vite.config.ts`. Change it before the
> first upload if you want a different one; changing it later creates a separate add-on.
