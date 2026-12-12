# Abha Raturi — Portfolio

A self-contained website. Open `index.html` in any browser; no internet or build step needed
(the web fonts load from Google, but the page falls back to system fonts offline).

## Files

| File | What it is |
|---|---|
| `index.html` | The works page — hero, artist statement, filters and the gallery |
| `about.html` | About & Experience — mediums, teaching timeline, education, contact |
| `assets/site.css` | All styling, shared by both pages |
| `assets/gallery.js` | Gallery behaviour: filters, search, masonry, lightbox, print |
| `works.js` | The catalogue: one line per artwork (title, description, category, size) |
| `images/` | 139 artworks, letterbox bars cropped, resized for the web |

The two pages each carry their own copy of the header and footer markup. That is
deliberate — it keeps the site to plain files with no build step. If you change the
contact details or the nav, change them in **both** HTML files.

## Editing

**Change a title or description** — open `works.js`, edit the text between the quotes, save, reload.

**Change contact details** — edit the footer in `index.html` *and* `about.html`.

**Change a job or degree** — edit `about.html` directly.

**Add a new work** — drop the photo in `images/` named e.g. `ex-0063.jpg`, then add a line to
`works.js` copying the shape of the lines around it (`w` and `h` are the image's pixel size).

## Categories

`installations`, `fineart`, `boards`, `rangoli`, `tyre`, `student`,
`ink`, `popup`, `festival`, `nature` — defined at the top of `works.js`.

## This site is live

Hosted on GitHub Pages at **https://abharaturi.github.io/**
from the repo https://github.com/abharaturi/abharaturi.github.io

To publish a change — edit a caption, add a work, update the contact details — run:

    git add -A && git commit -m "Describe the change" && git push

The live site rebuilds itself within a minute or so.

## Other free hosting

The folder is a plain static site, so almost any static host works. Ranked by effort:

1. **Netlify Drop** — https://app.netlify.com/drop
   Drag this whole `portfolio` folder onto the page. You get an HTTPS link in seconds.
   Free account keeps it permanently and lets you rename the address.

2. **Cloudflare Pages** — https://pages.cloudflare.com
   Same drag-and-drop upload, generous free tier, very fast worldwide.

3. **GitHub Pages** — free, best if you want version history.
   Create a repository, upload this folder's contents, then
   Settings → Pages → Source: `main` / root. Site appears at
   `https://<username>.github.io/<repo>/`.

Any of the three supports pointing your own domain name at it later.

### Google Sites

Google Sites cannot host a folder of HTML and JavaScript — it only builds pages inside its own
editor. You would have to rebuild the layout by hand and upload all 139 images one at a time, and
the filters, search and lightbox would be lost. If you specifically want a Google Sites page, the
practical route is to host the site on one of the three above and embed or link to it from Sites.
