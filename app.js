/* ============================================================
   Digital store — pure static, zero build, zero dependencies.
   Loads data/products.json + data/site.json and renders the
   whole shop client-side with hash routing.

   Routes:
     #/                    home (search + featured + categories + blog teaser)
     #/category/<slug>     category grid
     #/product/<id>        product page
     #/blog                blog listing
     #/blog/<id>           blog post

   Blog posts live in data/posts.json (optional — the shop still works
   without it). See README for the post format.
   ============================================================ */

let SITE = null;
let PRODUCTS = [];
let POSTS = [];

// ---------- small helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slugToTitle = (s) => s.split(/-|_/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const money = (n, cur) => (cur === 'USD' ? '$' : cur + ' ') + (n % 1 === 0 ? n : n.toFixed(2));
const img = (f) => 'data/images/' + f;
const categories = () => [...new Set(PRODUCTS.map((p) => p.category))];
const stars = (rating) =>
  Array.from({ length: 5 }, (_, i) =>
    `<span class="star${i < Math.round(rating) ? ' full' : ''}">★</span>`
  ).join('');

// ---------- load data ----------
async function init() {
  try {
    const [siteRes, prodRes, postRes] = await Promise.all([
      fetch('data/site.json'),
      fetch('data/products.json'),
      fetch('data/posts.json').then((r) => r.ok ? r.json() : []),
    ]);
    if (!siteRes.ok || !prodRes.ok) throw new Error('Could not load data files');
    SITE = await siteRes.json();
    PRODUCTS = (await prodRes.json()).filter((p) => p.published !== false);
    POSTS = (postRes || []).filter((p) => p && p.published !== false)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  } catch (err) {
    $('#app').innerHTML = `
      <div class="empty-state">
        <h2>Couldn't load the shop data</h2>
        <p class="muted">${esc(err.message)}<br>
        Serve this folder over HTTP (any static host) and make sure
        <code>data/products.json</code> and <code>data/site.json</code> exist.
        Opening the file directly from disk (file://) blocks fetch().</p>
      </div>`;
    return;
  }

  renderHeader();
  renderFooter();
  document.title = SITE.name;
  window.addEventListener('hashchange', render);
  render();
}

// ---------- header / footer ----------
function renderHeader() {
  $('#shop-logo').textContent = SITE.name;
  $('#main-nav').innerHTML =
    `<a href="#/" data-nav="home">Shop</a>` +
    categories()
      .map((c) => `<a href="#/category/${c}" data-nav="${c}">${esc(slugToTitle(c))}</a>`)
      .join('');
  if (POSTS.length) {
    const blog = document.createElement('a');
    blog.href = '#/blog';
    blog.className = 'sell-link';
    blog.dataset.nav = 'blog';
    blog.textContent = 'Blog';
    $('.sell-link').insertAdjacentElement('beforebegin', blog);
  }
}

function renderFooter() {
  $('#footer-grid').innerHTML = `
    <div>
      <p class="logo">${esc(SITE.name)}</p>
      <p class="muted small">${esc(SITE.footerNote)}</p>
    </div>
    <div>
      <h4>Shop</h4>
      ${categories().map((c) => `<a href="#/category/${c}">${esc(slugToTitle(c))}</a>`).join('')}
      ${POSTS.length ? '<a href="#/blog">Blog</a>' : ''}
    </div>
    <div>
      <h4>Contact</h4>
      <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
      ${SITE.social && SITE.social.instagram ? `<a href="${esc(SITE.social.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''}
      ${SITE.social && SITE.social.twitter ? `<a href="${esc(SITE.social.twitter)}" target="_blank" rel="noopener">X / Twitter</a>` : ''}
    </div>`;
  $('#footer-note').innerHTML = `© ${new Date().getFullYear()} ${esc(SITE.owner)} · All products are digital files`;
}

// ---------- product card ----------
function cardHTML(p) {
  const buyLabel = money(p.price, SITE.currency);
  return `
  <div class="product-card" data-id="${esc(p.id)}">
    <div class="card-media">
      <a href="#/product/${esc(p.id)}">
        <img src="${img(p.images[0])}" alt="${esc(p.title)}" loading="lazy">
      </a>
      <button class="fav-btn" data-fav="${esc(p.id)}" aria-label="Add to favorites">♡</button>
    </div>
    <div class="card-body">
      <a href="#/product/${esc(p.id)}" class="card-title">${esc(p.title)}</a>
      <div class="card-rating">
        <span class="stars" aria-hidden="true">${stars(p.rating)}</span>
        <span class="muted small">${p.rating}</span>
      </div>
      <p class="card-price">${buyLabel}</p>
      ${p.featured ? '<span class="badge">★ Seller’s pick</span>' : ''}
    </div>
  </div>`;
}

// ---------- route: about ----------
function renderAbout() {
  setNav('about');
  document.title = 'About · ' + SITE.name;
  $('#app').innerHTML = `
    <nav class="breadcrumb"><a href="#/">Shop</a> <span>/</span> About</nav>
    <h1 class="page-title">About ${esc(SITE.name)}</h1>
    <div class="long-desc about-text">
      ${(SITE.about || []).filter((l) => l.trim()).map((l) => `<p>${esc(l)}</p>`).join('')}
    </div>
    <div class="about-contact">
      <p class="muted">Questions about a product, or need a custom item?</p>
      <a class="btn-add-to-cart" href="mailto:${esc(SITE.email)}">Email ${esc(SITE.owner)}</a>
      ${SITE.social && SITE.social.instagram ? `<a class="about-social" href="${esc(SITE.social.instagram)}" target="_blank" rel="noopener">Instagram ↗</a>` : ''}
      ${SITE.social && SITE.social.twitter ? `<a class="about-social" href="${esc(SITE.social.twitter)}" target="_blank" rel="noopener">X / Twitter ↗</a>` : ''}
    </div>`;
  window.scrollTo(0, 0);
}

// ---------- route: home ----------
function renderHome() {
  setNav('home');
  document.title = SITE.name;
  const featured = PRODUCTS.filter((p) => p.featured);
  const catSections = categories()
    .map((cat) => {
      const items = PRODUCTS.filter((p) => p.category === cat);
      return `
      <section class="section" data-section="${esc(cat)}">
        <div class="section-head">
          <h2>${esc(slugToTitle(cat))}</h2>
          <a href="#/category/${esc(cat)}" class="link-arrow">View all →</a>
        </div>
        <div class="grid">
          ${items.map(cardHTML).join('')}
        </div>
      </section>`;
    })
    .join('');

  $('#app').innerHTML = `
    <section class="hero">
      <div class="hero-text" data-section="hero-text">
        <h1>${esc(SITE.tagline)}</h1>
        <p class="muted">${esc(SITE.description)}</p>
      </div>
      <form class="search-box" role="search">
        <input type="search" id="search-input" placeholder="Search templates, icons, presets..." aria-label="Search products">
        <button type="submit" aria-label="Search">🔍</button>
      </form>
      <p id="search-status" class="search-status muted small" aria-live="polite"></p>
    </section>
    ${featured.length
      ? `<section class="section" data-section="featured">
           <h2>Hand-picked by ${esc(SITE.owner)}</h2>
           <div class="grid">${featured.map(cardHTML).join('')}</div>
         </section>`
      : ''}
    ${catSections}
    ${
      PRODUCTS.length === 0
        ? `<section class="section"><div class="empty-state">
             <h2>Shop is coming soon</h2>
             <p class="muted">Add products to <code>data/products.json</code> and refresh.</p>
           </div></section>`
        : ''
    }`;

  wireSearch();
  wireFavs();
}

// live client-side search filter (no reload).
// Hides only the tagline + product cards that don't match;
// the search box itself stays visible so you can keep editing the query.
function wireSearch() {
  const input = $('#search-input');
  if (!input) return;
  const status = $('#search-status');
  const heroText = $('[data-section="hero-text"]');
  const cards = [...document.querySelectorAll('.product-card')];

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach((card) => {
      const match = !q || card.textContent.toLowerCase().includes(q);
      card.style.display = match ? '' : 'none';
      if (match) shown++;
    });
    // hide category section headers whose grid is fully filtered out
    document.querySelectorAll('[data-section]').forEach((sec) => {
      if (sec === heroText || sec.dataset.section === 'hero-text') return;
      const hasCard = sec.querySelector('.product-card');
      if (hasCard) {
        const visible = [...sec.querySelectorAll('.product-card')].some((c) => c.style.display !== 'none');
        sec.style.display = !q ? '' : visible ? '' : 'none';
      }
    });
    // keep the search box & tagline logic: tagline hides while searching
    if (heroText) heroText.style.display = q ? 'none' : '';
    if (status) {
      status.textContent = q
        ? shown > 0
          ? `${shown} result${shown === 1 ? '' : 's'} for “${input.value.trim()}”`
          : `No products match “${input.value.trim()}”. Try a different word.`
        : '';
    }
  });
  input.closest('form').addEventListener('submit', (e) => e.preventDefault());
}

// ---------- route: category ----------
function renderCategory(slug) {
  setNav(slug);
  const items = PRODUCTS.filter((p) => p.category === slug);
  document.title = slugToTitle(slug) + ' · ' + SITE.name;
  $('#app').innerHTML = `
    <nav class="breadcrumb"><a href="#/">Shop</a> <span>/</span> ${esc(slugToTitle(slug))}</nav>
    <h1 class="page-title">${esc(slugToTitle(slug))}</h1>
    <p class="muted">${items.length} product${items.length === 1 ? '' : 's'}</p>
    <div class="grid">${items.map(cardHTML).join('')}</div>
    ${items.length === 0 ? '<p class="muted">No products in this category yet.</p>' : ''}`;
  wireFavs();
}

// ---------- route: product ----------
function renderProduct(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return notFound();
  const others = PRODUCTS.filter((o) => o.id !== p.id && o.category === p.category).slice(0, 3);
  const buyHref = p.buyLink || SITE.buyLink;
  document.title = p.title + ' · ' + SITE.name;

  $('#app').innerHTML = `
    <nav class="breadcrumb">
      <a href="#/">Shop</a> <span>/</span>
      <a href="#/category/${esc(p.category)}">${esc(slugToTitle(p.category))}</a>
      <span>/</span> <span class="muted">${esc(p.title)}</span>
    </nav>

    <div class="product-layout">
      <div class="gallery">
        <div class="gallery-main"><img id="gallery-img" src="${img(p.images[0])}" alt="${esc(p.title)}"></div>
        ${
          p.images.length > 1
            ? `<div class="gallery-thumbs">
                ${p.images
                  .map(
                    (src, i) =>
                      `<button class="thumb${i === 0 ? ' active' : ''}" data-src="${img(src)}" aria-label="Image ${i + 1}">
                         <img src="${img(src)}" alt="" loading="lazy">
                       </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>

      <div class="product-info">
        <h1>${esc(p.title)}</h1>
        <p class="seller-row">Sold by <strong>${esc(SITE.owner)}</strong></p>
        <div class="product-rating">
          <span class="stars">${stars(p.rating)}</span>
          <span class="muted">${p.rating} · ${p.reviews} reviews</span>
        </div>
        <div class="price-block">
          <span class="price">${money(p.price, SITE.currency)}</span>
          <span class="badge-digital">Digital download</span>
        </div>
        <a class="btn-add-to-cart" href="${esc(buyHref)}" target="_blank" rel="noopener">
          Buy now — ${money(p.price, SITE.currency)}
        </a>
        <a class="btn-secondary" href="mailto:${esc(SITE.email)}?subject=I bought ${encodeURIComponent(p.title)}">Need help? Email me</a>

        <p class="product-desc short">${esc(p.shortDescription)}</p>

        <div class="includes-box">
          <h3>What you get</h3>
          <ul>${(p.includes || []).map((i) => `<li>✓ ${esc(i)}</li>`).join('')}</ul>
        </div>

        <dl class="meta-list">
          <dt>Delivery</dt><dd>Instant download — link sent by email</dd>
          <dt>Category</dt><dd><a href="#/category/${esc(p.category)}">${esc(slugToTitle(p.category))}</a></dd>
          ${p.tags && p.tags.length ? `<dt>Tags</dt><dd>${p.tags.map(esc).join(', ')}</dd>` : ''}
        </dl>
      </div>
    </div>

    <section class="section">
      <h2>About this product</h2>
      <div class="long-desc">
        ${p.description.split('\n').filter((l) => l.trim()).map((l) => `<p>${esc(l)}</p>`).join('')}
      </div>
    </section>

    ${
      others.length
        ? `<section class="section">
             <h2>More in ${esc(slugToTitle(p.category))}</h2>
             <div class="grid">${others.map(cardHTML).join('')}</div>
           </section>`
        : ''
    }`;

  // gallery thumbnail switching
  const main = $('#gallery-img');
  document.querySelectorAll('.gallery-thumbs .thumb').forEach((t) =>
    t.addEventListener('click', () => {
      main.src = t.dataset.src;
      document.querySelectorAll('.thumb').forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
    })
  );
  wireFavs();
  window.scrollTo(0, 0);
}

function notFound() {
  document.title = 'Not found · ' + SITE.name;
  $('#app').innerHTML = `
    <div class="empty-state">
      <h2>Product not found</h2>
      <p class="muted"><a href="#/">← Back to the shop</a></p>
    </div>`;
}

// ---------- blog ----------
const fmtDate = (d) =>
  d ? new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

// Minimal markdown-ish renderer: # / ## / ### headings, **bold**, *italic*,
// - / * / 1. lists, blank lines separate paragraphs. All text is escaped
// before parsing, so a post body can't inject HTML.
// `ids` (parallel to the heading lines) are stamped on headings so a
// table of contents can link to them.
function postProse(text, ids = []) {
  const lines = esc(String(text || '')).split('\n');
  let html = '', list = null, headIx = 0; // '<ul>' | '<ol>' while inside a list
  const endList = () => { if (list) { html += '</' + list + '>'; list = null; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const h = /^(#{1,4})\s+(.*)/.exec(line);
    if (h) {
      endList();
      const tag = h[1].length === 1 ? 'h2' : h[1].length === 2 ? 'h3' : 'h4';
      const idAttr = ids[headIx] ? ` id="${ids[headIx++]}"` : '';
      html += `<${tag}${idAttr}>${h[2]}</${tag}>`;
    } else if (/^[-*]\s+/.test(line)) {
      if (list !== '<ul>') { endList(); list = '<ul>'; html += list; }
      html += `<li>${line.replace(/^[-*]\s+/, '')}</li>`;
    } else if (/^\d+\.\s+/.test(line)) {
      if (list !== '<ol>') { endList(); list = '<ol>'; html += list; }
      html += `<li>${line.replace(/^\d+\.\s+/, '')}</li>`;
    } else {
      endList();
      html += `<p>${line}</p>`;
    }
  }
  endList();
  return html
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

// ---------- route: blog listing ----------
const blogFilters = { q: '', tag: null };

const blogTags = () =>
  [...new Set(POSTS.flatMap((p) => p.tags || []))].sort((a, b) => a.localeCompare(b));

function blogRowHTML(p) {
  return `
  <a class="blog-row" href="#/blog/${esc(p.id)}">
    <div class="blog-row-cover">${p.cover ? `<img src="${img(p.cover)}" alt="" loading="lazy">` : '<span class="blog-no-img">✎</span>'}</div>
    <div class="blog-row-body">
      <p class="muted small">${fmtDate(p.date)}${p.tags && p.tags.length ? ' · ' + p.tags.map(esc).join(' · ') : ''}</p>
      <h3>${esc(p.title)}</h3>
      <p class="blog-excerpt">${esc(p.excerpt || '')}</p>
    </div>
  </a>`;
}

function filteredPosts() {
  const q = blogFilters.q.trim().toLowerCase();
  return POSTS.filter((p) => {
    if (blogFilters.tag && !(p.tags || []).includes(blogFilters.tag)) return false;
    if (!q) return true;
    return [p.title, p.excerpt, p.body, (p.tags || []).join(' ')]
      .join(' ').toLowerCase()
      .includes(q);
  });
}

function tagChips(activeTag) {
  return blogTags()
    .map((t) => `<a class="tag-chip${activeTag === t ? ' on' : ''}" href="#/blog/tag/${esc(t)}">#${esc(t)}</a>`)
    .join('');
}

function updateBlogList() {
  const list = $('#blog-list');
  if (!list) return;
  const shown = filteredPosts();
  const q = blogFilters.q.trim();
  list.innerHTML = shown.length
    ? shown.map(blogRowHTML).join('')
    : `<p class="muted">No posts match${q ? ` “${esc(q)}”` : ''}${blogFilters.tag ? ` under #${esc(blogFilters.tag)}` : ''}.</p>`;
  const status = $('#blog-search-status');
  if (status) status.textContent = q ? `${shown.length} result${shown.length === 1 ? '' : 's'} for “${q}”` : '';
}

function renderBlog(presetTag = null) {
  setNav('blog');
  document.title = 'Blog · ' + SITE.name;
  blogFilters.tag = presetTag && blogTags().includes(presetTag) ? presetTag : null;
  const tags = blogTags();
  $('#app').innerHTML = `
    <nav class="breadcrumb"><a href="#/">Shop</a> <span>/</span> Blog</nav>
    <h1 class="page-title">Blog</h1>
    <p class="muted">Notes, workflows and lessons from building ${esc(SITE.name)}.</p>
    <div class="blog-tools">
      <form class="search-box" role="search" id="blog-search-form">
        <input type="search" id="blog-search-input" placeholder="Search posts..." aria-label="Search posts" value="${esc(blogFilters.q)}">
        <button type="submit" aria-label="Search">🔍</button>
      </form>
      ${tags.length ? `<div class="tag-filters">
        <a class="tag-chip${blogFilters.tag ? '' : ' on'}" href="#/blog">All</a>
        ${tagChips(blogFilters.tag)}
      </div>` : ''}
      <p id="blog-search-status" class="search-status muted small" aria-live="polite"></p>
    </div>
    <div class="blog-list blog-list-all" id="blog-list"></div>`;
  updateBlogList();
  $('#blog-search-input').addEventListener('input', (e) => {
    blogFilters.q = e.target.value;
    updateBlogList();
  });
  $('#blog-search-form').addEventListener('submit', (e) => e.preventDefault());
  window.scrollTo(0, 0);
}

// ---------- route: blog post ----------
// Pull the headings out of a post body so a table of contents can be built.
// Must match postProse's heading detection exactly (#{1,4}), because the
// ids are stamped on headings positionally.
function postHeadings(text) {
  const out = [];
  String(text || '').split('\n').forEach((raw, i) => {
    const m = /^(#{1,4})\s+(.*)$/.exec(raw.trim());
    if (m) out.push({ level: m[1].length, text: m[2].replace(/\*\*/g, '').trim(), id: 'h-' + i });
  });
  return out;
}

// "More from the blog": up to 3 cards, most-related first. Relatedness =
// how many tags the post shares with this one (POSTS is date-descending,
// and sort is stable, so ties fall back to most recent).
function relatedPosts(p) {
  const myTags = p.tags || [];
  return POSTS.filter((o) => o.id !== p.id)
    .sort((a, b) =>
      (b.tags || []).filter((t) => myTags.includes(t)).length -
      (a.tags || []).filter((t) => myTags.includes(t)).length
    )
    .slice(0, 3);
}

function tocListHTML(heads) {
  return heads
    .map(
      (h) =>
        `<li class="lvl${h.level}"><a href="#${esc(h.id)}" data-toc="${esc(h.id)}">${esc(h.text)}</a></li>`
    )
    .join('');
}

function renderPost(id) {
  const p = POSTS.find((x) => x.id === id);
  if (!p) return notFound();
  setNav('blog');
  document.title = p.title + ' · ' + SITE.name;
  const others = relatedPosts(p);
  const heads = postHeadings(p.body);
  const postTags = (p.tags || []).filter(Boolean);

  $('#app').innerHTML = `
    <nav class="breadcrumb"><a href="#/">Shop</a> <span>/</span> <a href="#/blog">Blog</a> <span>/</span> <span class="muted">${esc(p.title)}</span></nav>
    <div class="post-layout${heads.length ? ' has-toc' : ''}${postTags.length ? ' has-labels' : ''}">
      ${
        heads.length
          ? `<aside class="post-side post-toc">
               <h3 class="side-title">In this post</h3>
               <ul class="toc-list">${tocListHTML(heads)}</ul>
             </aside>`
          : ''
      }
      <article class="post">
        <header class="post-head">
          <h1>${esc(p.title)}</h1>
          <p class="muted small">${fmtDate(p.date)}${postTags.length ? ' · ' + postTags.map(esc).join(' · ') : ''}</p>
        </header>
        ${p.cover ? `<div class="post-cover"><img src="${img(p.cover)}" alt=""></div>` : ''}
        <div class="post-body">${postProse(p.body, heads.map((h) => h.id))}</div>
        <a class="btn-back" href="#/blog">← All posts</a>
      </article>
      ${
        postTags.length
          ? `<aside class="post-side post-labels">
               <h3 class="side-title">Labels</h3>
               <div class="tag-chips">${postTags
                 .map((t) => `<a class="tag-chip" href="#/blog/tag/${esc(t)}">#${esc(t)}</a>`)
                 .join('')}</div>
               <p class="muted small" style="margin-top:10px">Filter the blog by any of these labels.</p>
             </aside>`
          : ''
      }
      ${
        others.length
          ? `<section class="section post-related">
               <h2>More from the blog</h2>
               <div class="blog-list">${others.map(blogRowHTML).join('')}</div>
             </section>`
          : ''
      }
    </div>`;

  // smooth-scroll the table of contents without touching the hash router
  document.querySelectorAll('[data-toc]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const el = document.getElementById(a.dataset.toc);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    })
  );
  window.scrollTo(0, 0);
}

// ---------- favorites (localStorage) ----------
const favs = () => JSON.parse(localStorage.getItem('fav:' + SITE.name) || '[]');
function wireFavs() {
  const stored = favs();
  document.querySelectorAll('.fav-btn').forEach((btn) => {
    if (stored.includes(btn.dataset.fav)) {
      btn.classList.add('on');
      btn.textContent = '♥';
    }
    btn.addEventListener('click', () => {
      const list = favs();
      const i = list.indexOf(btn.dataset.fav);
      i === -1 ? list.push(btn.dataset.fav) : list.splice(i, 1);
      localStorage.setItem('fav:' + SITE.name, JSON.stringify(list));
      btn.classList.toggle('on');
      btn.textContent = btn.classList.contains('on') ? '♥' : '♡';
    });
  });
}

// ---------- router ----------
function setNav(active) {
  document.querySelectorAll('#main-nav a').forEach((a) =>
    a.classList.toggle('active', a.dataset.nav === active)
  );
  const about = $('.sell-link[href="#/about"]');
  if (about) about.style.fontWeight = active === 'about' ? '700' : '';
  const blog = $('.sell-link[data-nav="blog"]');
  if (blog) blog.style.fontWeight = active === 'blog' ? '700' : '';
}

function render() {
  const hash = location.hash || '#/';
  const mCat = hash.match(/^#\/category\/([\w-]+)$/);
  const mProd = hash.match(/^#\/product\/([\w-]+)$/);
  const mBlogTag = hash.match(/^#\/blog\/tag\/([\w-]+)$/);
  const mBlog = hash.match(/^#\/blog\/([\w-]+)$/);
  const mBlogList = hash.match(/^#\/blog$/);
  const mAbout = hash.match(/^#\/about$/);

  if (mCat) return renderCategory(mCat[1]);
  if (mProd) return renderProduct(mProd[1]);
  if (mBlogTag) return renderBlog(mBlogTag[1]);
  if (mBlog) return renderPost(mBlog[1]);
  if (mBlogList) return renderBlog();
  if (mAbout) return renderAbout();
  return renderHome();
}

init();
