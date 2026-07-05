# Khurram Shahzad — Portfolio

A dark, orange-accented portfolio site for a graphic designer & video editor.
Sections: hero (with your photo), software/tools, a folder-style portfolio
browser (category → sub-category → designs), about, contact, and a WhatsApp
footer CTA. Pure HTML/CSS/JS — no build step, no dependencies.

## Files
- `index.html` — page markup
- `styles.css` — all styling
- `script.js` — folder browser, lightbox, scroll reveal, smooth anchor scrolling
- `assets/portfolio-data.js` — auto-generated list of your portfolio folders/images (edit `assets/portfolio-manifest.json` and regenerate if you add more work)
- `assets/portfolio/<category>/<sub-category>/*.jpg` — your actual design files, organized exactly like your original folders
- `assets/profile/khurram-shahzad.jpg` — your profile photo (used in the hero and about section)

## Adding more work later
1. Drop new images into the matching folder under `assets/portfolio/<category>/<sub-category>/`.
2. Add the filenames to that sub-category's `"images"` array in `assets/portfolio-manifest.json`.
3. Re-generate `assets/portfolio-data.js` from the manifest (or just edit `PORTFOLIO_DATA` in that file directly — it's the same JSON, assigned to a JS variable).
4. To add a brand-new category or sub-category, add a folder + a matching entry in the manifest/data file with a `label` (and an `icon` for top-level categories).

## Run locally
Just open `index.html` in a browser, or serve it:
```bash
npx serve .
```

## Deploy to Vercel (free)

**Option A — Vercel website (no terminal needed)**
1. Go to https://vercel.com and sign up / log in (free).
2. Click **Add New → Project**.
3. Choose **"Deploy without Git"** / drag-and-drop, and drop this whole folder (or the zip, unzipped) onto the upload area.
4. Framework preset: **Other** (it's static, no build command needed).
5. Click **Deploy**. You'll get a live `your-project.vercel.app` URL in under a minute.

**Option B — Vercel CLI**
```bash
npm i -g vercel
cd portfolio
vercel        # follow prompts, choose defaults
vercel --prod # promote to production URL
```

**Option C — GitHub + Vercel (best for future edits)**
1. Push this folder to a new GitHub repo.
2. In Vercel, click **Add New → Project → Import Git Repository**, pick the repo.
3. Leave build settings blank (static site) and click **Deploy**.
4. Every future `git push` auto-deploys.

## Customize
- Colors/fonts: edit the `:root` variables at the top of `styles.css`.
- Copy: edit text directly in `index.html`.
- Contact details (WhatsApp link, email): search `index.html` for `wa.me` and `mailto:` and update in the few places they appear.
- Photo: replace `assets/profile/khurram-shahzad.jpg` with a new image (keep the same filename, or update the `src` in `index.html`).
