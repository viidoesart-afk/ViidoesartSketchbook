# Vii's sketchbook portfolio

A cute Y2K scrapbook portfolio: a paper landing page with Vii's intro, then a spiral-bound sketchbook with real page turns, washi tape, pastel doodles and a demo contact form.

Handles and artwork are Vii's own. The six featured pieces on the Work page link back to their original posts on X; the rest open in the same preview with their title, year and description.

## Preview

Open `index.html` in any modern browser. No build step, no dependencies to install.

Fonts load from Google Fonts, so an internet connection gives you the intended look. Without it, the site falls back to rounded system fonts.

## Files

| File | What it is |
| --- | --- |
| `index.html` | All page content and the inline doodle library |
| `styles.css` | Layout, landing page, notebook styling, tape, responsive rules |
| `script.js` | Page turning, artwork preview, sparkles, demo form |
| `favicon.svg` | The little flower tab icon |
| `art/web/` | Optimised WebP copies of the artworks and cover photo used on the page |
| `art/` | Full-size originals (not loaded by the page) |

## Pages

The site opens on a **landing page** with Vii's intro, social links and a button that scrolls down to the sketchbook.

1. **Work** - intro, cover photo, commissions note and the six featured pieces.
2. **More work** - eleven more pieces across two pages, plus a link to the rest of Vii's sketches on X.
3. **About** - who Vii is, what they like, and what they are currently obsessed with.
4. **Contact** - email, socials and the demo form.

Each artwork card opens a larger preview with the title, year, media and a description. If the card has a `data-url`, a **see this post on X** button also opens the original tweet in a new tab.

## Editing

1. **Name + title** - search for `Vii` in `index.html`.
2. **Email** - `Viidoesart@gmail.com` appears in the commission box and on the contact page.
3. **Social links** - the four rows in the Contact spread point to Instagram, X, VGen and Tumblr.
4. **Artwork** - each card is a `<button class="art-card">` with:

   ```html
   <button class="art-card" type="button"
           data-title="Title" data-year="2026" data-media="digital"
           data-url="https://x.com/vironic4_arts/status/..."
           data-desc="A sentence about the piece.">
     <span class="art-frame">
       <span class="art-visual" style="--art-bg:#bfe4f6">
         <img src="art/web/work-1.webp" alt="Describe the picture" style="object-position:center 0%">
       </span>
       <span class="art-cap">Title, 2026</span>
     </span>
   </button>
   ```

   `data-url` is optional; leave it off and the X button stays hidden for that piece.

   Thumbnails fill their frame (`object-fit: cover`), so use `object-position` to pick the crop. The preview shows the whole image uncropped.

   To add a piece, copy a whole card block, change the data attributes, caption and image, and add the new file to `art/web/` (around 1600 px on the long side, WebP).
5. **Colors** - tweak the CSS variables at the top of `styles.css` (`--yellow`, `--pink`, `--sky`, `--cover`, etc.).

## Page turning

- Scroll down or use the landing button to reach the sketchbook.
- Use the dots under the notebook or the prev/next arrows to turn pages.
- Arrow keys also flip pages (unless you're typing in a field or still up on the landing page).
- On desktop, a real page peels over the spiral spine; the back of the sheet shows the next left-hand page.
- On mobile the notebook stacks into one column and turns with a soft slide/fade.
- If the visitor prefers reduced motion, pages change instantly.

## Contact form

The form is a front-end demo: it validates, clears and shows a thank-you note, but it does not send anything. Point it at [Formspree](https://formspree.io/), Netlify Forms, or your own endpoint by changing the `<form>` in `index.html` and the submit handler in `script.js`.
