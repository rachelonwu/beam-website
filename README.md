# BEAM — Black Expression Arts & Media

Official website for BEAM and its events, starting with **VISIONS Film Festival 2027**
(February 27, 2027 · Wong Auditorium, MIT).

This is a plain static site: HTML, CSS, and JavaScript, with no build step and nothing to install.
It runs on **GitHub Pages** for free and works with a custom domain.

## Site map

| Page | File | Purpose (from the user flow) |
|---|---|---|
| Home | `index.html` | Hero, liquid glass mission story, and the VISIONS spotlight with tickets |
| About | `about/index.html` | About BEAM (placeholder copy based on the BEAM Instagram post) and the contact form (`#contact`) |
| Team | `team/index.html` | Founders and executive board: photo and bio placeholders |
| VISIONS | `visions/index.html` | Event page: what VISIONS is, its three goals, panel, the night (2-pager text), run of show, Why MIT, filmmakers |
| Submit a Film | `submit/index.html` | How to submit → FilmFreeway |
| Partners | `partners/index.html` | Current partners + sponsorship contact form |
| 404 | `404.html` | Not-found page |

Shared files: `css/styles.css` (all styling), `js/main.js` (links, forms, countdown, animation), `assets/`.

## Before launch: things to fill in

All of these live in the `SITE` block at the top of **`js/main.js`**:

1. **Eventbrite link**: `SITE.links.tickets`. Every "Get tickets" button on the site updates automatically.
2. **FilmFreeway link**: `SITE.links.filmfreeway`.
3. **Forms**: create two free forms at [formspree.io](https://formspree.io) (Contact, Sponsorship) and paste each
   form ID into `SITE.forms.contact.formspreeId` and `SITE.forms.sponsorship.formspreeId`.
   Until you add them, the forms open the visitor's email app, addressed to the team.

Content to replace in the HTML:

- **Team photos and bios**: add images to `assets/team/` and replace the placeholders in `team/index.html`
  (the HTML comment in each card shows the exact tag to use). Fill in names, positions, and bios.
- **About copy**: the About page and the home page scroll story use placeholder text describing BEAM. Edit as needed.
- **Speakers**: `visions/index.html`, section `#speakers`.
- **Partner logos**: `partners/index.html`, the "Partner logo" boxes.
- **BEAM logo**: `assets/logos/beam-logo.png` (header and footer). The tab icon (`assets/favicon.png`) uses the logo's "B".
- **Social share image**: `assets/og-image.svg` is a placeholder. Facebook, iMessage, and LinkedIn previews need a
  PNG or JPG, so export a 1200×630 `og-image.png` and update the `og:image` tag on each page.

## Preview locally

The pages use folder-style links (`/about/`), so preview with a small local server
instead of double-clicking the file:

```bash
cd beam-website
python -m http.server 8000
# open http://localhost:8000
```

## Publish on GitHub Pages

1. Create a new repository on GitHub (for example `beam-website`). Don't add a README.
2. Push this folder:
   ```bash
   git remote add origin https://github.com/<your-account>/beam-website.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then choose
   **Branch: `main` / `(root)`** and click **Save**.
4. After a minute or two the site is live at `https://<your-account>.github.io/beam-website/`.

## Connect a custom domain

1. In **Settings → Pages → Custom domain**, enter your domain (for example `www.beamarts.org`) and save.
   GitHub then adds a `CNAME` file to the repo for you.
2. At your domain registrar, add these DNS records:
   - `www` → **CNAME** → `<your-account>.github.io`
   - apex/root (`@`) → **A** records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. When DNS has updated (this can take up to 24 hours), tick **Enforce HTTPS**.

> The 404 page uses root-relative paths (`/css/...`), so it is styled correctly once the custom domain is live.
> Every other page works at both the `github.io` address and the custom domain.

## Adding a future event

Each event gets its own tab in the top navigation.

1. Copy the `visions/` folder to a new folder (for example `summit-2028/`) and edit its content.
2. In **every** page's header, copy the VISIONS `<li>` line in the nav and point it to the new folder.
   The nav order is VISIONS, Submit, Partners, Team, About, with events first.

## Design notes

Minimal and futuristic, based on the team's Pinterest board: black space, prismatic light streaks, a spectrum palette
from crimson through amber and cyan to violet, and frosted-glass panels. Titles lead and body copy stays short.

- **Type:** *Geist* for headlines and text, and *Instrument Serif* italic for accent words.
- **Home scroll story:** the liquid glass section is a WebGL shader in `js/main.js` (`liquid glass`), modeled on the
  dimensional glass of Apple's newer icons: a thick glass bubble filled with flowing colour in the site's spectrum,
  deeper in the middle (so text stays readable) and luminous at the rim, on a plain black background. As you scroll it moves from one drop, to a rising drop, to three drops, and
  back to one larger form, while the four mission statements change one at a time. The statements are plain HTML in
  `index.html` (`.story-step`). Browsers without WebGL get a static glass orb instead.
- **No small text:** nothing on the site goes below about 16px. Please don't add small uppercase labels.
- **VISIONS logo:** `assets/logos/visions-logo.png` was taken from the 2-pager and upscaled.
  Replace it with the original vector (SVG) file when you have it, keeping the same filename.
- **Motion:** visitors who choose reduced motion in their system settings get no animation.
- Colors and fonts are CSS variables at the top of `css/styles.css`.

- **Contact forms:** both message fields require at least 100 words (set by `data-min-words` on the textarea).

- **After editing CSS or JS:** bump `VER` in the page generator, or change the `?v=` number on the `styles.css` and `main.js`
  links in each page, so visitors' browsers load the new files instead of cached copies.
