# Abha Raturi — Portfolio

A self-contained website. Open `index.html` in any browser; no internet or build step needed
(the web fonts load from Google, but the page falls back to system fonts offline).

## Files

| File | What it is |
|---|---|
| `index.html` | The works page — hero, artist statement, filters and the gallery |
| `about/index.html` | About & Experience — served at `/about/`, no .html in the URL |
| `about.html` | A redirect to `/about/`, so links shared before the move still work |
| `assets/site.css` | All styling, shared by both pages |
| `assets/gallery.js` | Gallery behaviour: filters, search, masonry, lightbox, print |
| `assets/ui.js` | Reveal on scroll, stat counters, section rail, back-to-top |
| `assets/testimonials.js` | Pulls approved feedback from your Google Sheet |
| `works.js` | The catalogue: one line per artwork (title, description, category, size) |
| `images/` | The artworks, sized for the web. The works count on both pages comes from `works.js`, so it stays right as you add pieces. |

The two pages each carry their own copy of the header and footer markup. That is
deliberate — it keeps the site to plain files with no build step. If you change the
contact details or the nav, change them in **both** HTML files.

## Editing

**Change a title or description** — open `works.js`, edit the text between the quotes, save, reload.

**Change contact details** — edit the footer in `index.html` *and* `about/index.html`.

**Change a job or degree** — edit `about/index.html` directly.

> Paths inside `about/index.html` start with `../` because it sits one folder down.
> A new image there is `../images/x.jpg`, not `images/x.jpg`.

**Add a new work** — drop the photo in `images/` named e.g. `ex-0064.jpg`, then add a line to
`works.js` copying the shape of the lines around it (`w` and `h` are the image's pixel size).

Include `added:"YYYY-MM-DD"` and the piece appears **first in the gallery**, ahead of
everything undated. Several dated works sort newest first among themselves. Without a
date it simply sits in catalogue order.

```js
{id:"ex-0064",added:"2027-01-20",w:900,h:1200,cat:"boards",
 collection:"Exhibitions & Installations",title:"...",desc:"..."},
```

The works count on the gallery page counts `works.js` itself, so it updates on its own.
The figure on the About page is typed in — change it there too.

## Feedback and testimonials

Visitors can send feedback; nothing appears on the site until you approve it.
GitHub Pages cannot run server code, so approval happens in a Google Sheet.

**How it works once set up**

1. Visitor clicks "Share your feedback" on the About page and fills your Google Form.
2. Google emails you that a response arrived.
3. You open the Sheet and tick the **Approved** box on that row.
4. Within a few minutes it appears in the Testimonials section. No code, no push.

Anything you do not tick stays private — it is never fetched by the site.

**Setup, about ten minutes, once**

1. **Create the form.** forms.google.com -> blank form. Three short-answer questions:
   `Your name`, `Your role / school`, `Your message` (make the last one Paragraph).
   Under Settings, leave "Collect email addresses" **off** unless you want it —
   if you turn it on, do not publish that column (step 4).
2. **Turn on email alerts.** In the form's Responses tab -> three-dot menu ->
   "Get email notifications for new responses".
3. **Link a sheet.** Responses tab -> the green Sheets icon -> Create new spreadsheet.
4. **Add the approval column and an Approved tab.**
   - In `Form Responses 1`, put `Approved` in the first empty header cell
     (likely `E1`), then select `E2:E` -> Insert -> Tick box.
   - Add a second tab, rename it `Approved`.
   - In that tab, type headers in row 1: `Name`, `Role / School`, `Message`.
   - In `A2` put:
     `=FILTER('Form Responses 1'!B2:D, 'Form Responses 1'!E2:E=TRUE)`
     (adjust `B2:D` if your columns differ — it should cover name, role, message.)
5. **Publish only that tab.** File -> Share -> Publish to web ->
   choose **Approved** (not "Entire document") and **Comma-separated values (.csv)**
   -> Publish. Copy the URL it gives you.
6. **Paste both URLs** into `assets/testimonials.js`, at the top:
   ```js
   var TESTIMONIALS_CONFIG = {
     sheetCsvUrl: "<the published CSV URL from step 5>",
     formUrl: "<your form's Send -> link URL>"
   };
   ```
   Then commit and push. The section appears as soon as one row is ticked.

**Important:** only the `Approved` tab is published, so unapproved messages
stay private. Never publish "Entire document" — that would expose everything,
including anything you decided not to show.

Until both URLs are filled in, the testimonials and feedback blocks stay
hidden, so the page never shows a half-built feature.

## After you push

GitHub Pages serves files with `cache-control: max-age=600`, so a browser that
has visited before may show a copy up to **10 minutes old**. The site is live
straight away; you are just looking at a cached one.

- To see it now: **Cmd/Ctrl + Shift + R**, or pull-to-refresh on a phone.
- New visitors always get the current version.

The `?v=` on the script and stylesheet links in both HTML files exists so the
page can never load new HTML with old JavaScript, which could break rather than
just look stale. If you change anything in `assets/` or `works.js`, bump that
string in **both** HTML files — any new value works, e.g. the date. If you
forget, the cache clears itself within ten minutes anyway.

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
editor. You would have to rebuild the layout by hand and upload every image one at a time, and
the filters, search and lightbox would be lost. If you specifically want a Google Sites page, the
practical route is to host the site on one of the three above and embed or link to it from Sites.
