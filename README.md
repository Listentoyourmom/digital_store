# Your Digital Store

A small shop website for selling digital products (templates, icon packs, presets, files…) — plus a blog. **No coding needed to use it.** You just edit a few
plain files (like filling in a form), save, and the site updates itself.

---

## Before you start

The whole website is the folder you are in. It contains:

| File / folder | What it is | Do you need to touch it? |
|---|---|---|
| `data/products.json` | **Your products.** Add a new product here. | ★ Most often |
| `data/posts.json` | **Your blog posts.** Add a new post here. | ★ When you blog |
| `data/site.json` | **Your shop's identity:** name, tagline, email, socials, the default "Buy" link, About-page text. | Once or twice |
| `data/images/` | Pictures used by products and blog covers. | When you add images |
| `index.html`, `app.js`, `style.css` | The engine of the site. | Almost never |

Two important things to know:

- **You never edit the big code files.** 99% of your work is editing the three JSON
  files in `data/`. They look like forms: `"key": "value"`, one field per line.
- **Changes are not live until you refresh the page.** Save your file, then press
  **F5** in the browser. If it looks like nothing changed, do a hard refresh:
  **Ctrl + Shift + R** (Mac: **Cmd + Shift + R**).

---

## Step 0 — See the site in your own computer

Open a terminal (on Mac: Terminal; on Windows: search "PowerShell" or "Command Prompt")
and run:

```
cd path-to-your/digital_store
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser. That's your live shop.

> Why can't I just double-click `index.html`? The site loads its data files with a
> method the browser only allows over `http://` — so it must be *served*, not opened
> from disk. The one command above does that. Stop the server any time with
> **Ctrl + C** in the terminal.

---

## Step 1 — Make the shop about *you* (do this first)

Open `data/site.json` in any text editor (Notepad, TextEdit, VS Code — anything).
It is a plain form. Change the values between the quotation marks:

- `name`, `tagline`, `description` — the text at the top of the site.
- `owner` — your name (shown on the About page and product pages).
- `email` — where buyers reach you.
- `buyLink` — **the payment link every product uses by default** (Stripe, Gumroad,
  Lemon Squeezy, PayPal… anything that takes money and emails the download link).
- `social` — your Instagram / X links (leave empty if you don't have them).
- `about` — the text of your About page, one paragraph per line.

Save → hard refresh. The whole site now uses your info.

---

## Step 2 — Add your first product

1. **Prepare a picture.** Make an image that shows off the product (square looks
   best, e.g. 1000×1000 pixels). Save it into `data/images/` with a simple name,
   e.g. `my-lut-pack.jpg`.

2. **Copy this block** and paste it at the end of `data/products.json`
   (inside the big square-bracket list, after the last product's closing `}`,
   after a comma):

```json
{
  "id": "my-lut-pack",
  "title": "Moody LUT Pack — 40 Presets",
  "category": "presets",
  "price": 12,
  "rating": 5.0,
  "reviews": 3,
  "shortDescription": "One honest sentence, shown on the card.",
  "description": "The full description shown on the product page. Blank line = new paragraph.",
  "includes": ["What buyers get, item by item", "One line each"],
  "images": ["my-lut-pack.jpg"],
  "featured": false,
  "published": true
}
```

3. **Save → hard refresh.** The product appears.

### Field by field

| Field | What it does | Notes |
|---|---|---|
| `id` | The product's web address (`…/#/product/my-lut-pack`) | Must be unique; lowercase, no spaces. |
| `title` | What buyers see | Any text. |
| `category` | Groups products; **a new word creates a new category** — it shows up in the menu automatically. | |
| `price` | Number only | Currency is set once in `site.json` (`"currency"`). |
| `rating` / `reviews` | The stars on the card | Set them honestly; update as real reviews come in. |
| `shortDescription` | The one-liner on the card | Short! |
| `description` | The long text on the product page | Blank line = new paragraph. |
| `includes` | "What you get" checklist | One string per item. |
| `images` | Pictures, in order | Filenames inside `data/images/`. First one is the card image; the rest become switchable thumbnails. |
| `featured` | `true` puts it in the "Hand-picked" row on the home page | Use for your best 2–4 products. |
| `published` | `false` hides the product (draft) without deleting it | |

Extra optional fields: `"buyLink": "https://buy.stripe.com/…"` to override the
default payment link for just this product, and `"tags": ["luts", "lightroom"]`
which show on the product page.

---

## Step 3 — Add a blog post (optional, any time)

The blog section is added to the site the moment you have at least one published
post: a **Blog** link appears in the top-right of the menu, next to About.

1. **Cover picture (optional):** save an image into `data/images/`, e.g. `my-post.jpg`.

2. **Copy this block** into `data/posts.json`:

```json
{
  "id": "my-post-slug",
  "title": "My post title",
  "date": "2026-11-28",
  "tags": ["workflow"],
  "cover": "my-post.jpg",
  "excerpt": "One or two lines that make people click.",
  "body": "First paragraph of the post.\n\nSecond paragraph. You can use **bold** and *italic* and lists:\n\n- bullet one\n- bullet two\n\nAnd a section heading below:\n\n## A new section\n\nText under the heading.",
  "published": true
}
```

3. **Save → hard refresh.**

### The little tricks that matter

- **Everything in a JSON string must fit on one line.** A line break inside the
  quotes would break the file. That's why the examples use `\n` — it means
  "line break". `\n\n` = new paragraph.
- **Headings inside a post:** start a line with `## ` (or `### `, `#### `) for a
  smaller heading. Posts with 2+ headings automatically get an **"In this post"
  catalogue on the left** of the post page.
- **`tags` are labels** — e.g. `"notion"`, `"photography"`. Labels power the whole
  blog's filtering: the chips under the search box, the **Labels panel** on each
  post, and the "More from the blog" suggestions. Give every post at least one tag.
- **`date`** is `YYYY-MM-DD`. Newer posts float to the top.
- **`published: false`** hides a draft without deleting it.
- If a line in the file is wrong (missing comma, stray quote), the blog won't
  load at all — browsers are strict about JSON. Fix the exact spot; the error is
  usually a missing comma after the previous entry.

---

## What the blog looks like (you get this for free)

- `Blog` page: search box + label chips (All, #tag…). Search and labels combine.
- Post page: **catalogue on the left** (when the post has 2+ headings), the post,
  **its labels on the right**, and up to **3 related posts** underneath (chosen by
  shared labels, newest first).
- Label pages: clicking any label chip opens that label's filtered view —
  `…/#/blog/tag/notion`.

---

## Step 4 — Put the site on the internet

Upload **the whole folder** to any static host. There is nothing to build or install:

- **Netlify / Cloudflare Pages:** drag the folder in — done in 30 seconds.
- **GitHub Pages:** push the folder to a repo, Settings → Pages → deploy from branch.
- **Your own server:** copy the folder to the web directory.

No config files, no database, no install step. Plain files, served as-is.

---

## Everyday cheatsheet

| I want to… | What to do |
|---|---|
| Add a product | `data/images/` + block in `products.json` → refresh |
| Add a post | block in `posts.json` → refresh |
| Change the shop name / email / payment link | `site.json` → refresh |
| Hide something temporarily | `"published": false` on that entry → refresh |
| Promote a product to the home page | `"featured": true` → refresh |
| Rename a category | change its `category` value (old and new links will differ, so pick one word and use it from now on) |
| See the site locally | `python3 -m http.server 8000` → http://localhost:8000 |

## Two last tips

- **Square images look best** in the product grid; the first image is the card's
  face, extra ones are click-to-switch thumbnails.
- The heart button (favorites) works out of the box — it stores what a visitor
  liked in *their* browser. No server or accounts needed.
