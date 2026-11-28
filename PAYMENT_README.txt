For a static site the key constraint is: you can't run a backend, so you can't accept card payments yourself. The standard scheme is to outsource the money + delivery to a payment provider, and your site just holds links. Here are the options, simplest first:

Scheme A — External "link" providers (easiest, what I built for)

Your button (buyLink) points at a payment page hosted by someone else. They handle payment and file delivery (buyer gets a download link after purchase).

┌──────────────────┬──────────────┬────────────────────────────────────────────────────────────┐
│     Provider     │   Good for   │                           Notes                            │
├──────────────────┼──────────────┼────────────────────────────────────────────────────────────┤
│ Stripe Payment   │ Just the     │ No file delivery — you must send files yourself (email /   │
│ Links            │ money        │ your own link)                                             │
├──────────────────┼──────────────┼────────────────────────────────────────────────────────────┤
│ Gumroad          │ Digital      │ Payment + instant download delivery + "Pay what you want"  │
│                  │ goods        │ + creator fees                                             │
├──────────────────┼──────────────┼────────────────────────────────────────────────────────────┤
│ Lemon Squeezy    │ Digital      │ Payment + delivery + it's a "merchant of record" (handles  │
│                  │ goods        │ sales tax for you)                                         │
├──────────────────┼──────────────┼────────────────────────────────────────────────────────────┤
│ PayPal buttons   │ Simple       │ One-click checkout, higher fees                            │
└──────────────────┴──────────────┴────────────────────────────────────────────────────────────┘

Workflow per product: create a payment link on the provider → paste its URL into the product's "buyLink" in data/products.json. Done — that's the whole integration. No code.

Scheme B — Stripe Checkout + a tiny webhook (more control, still mostly static)

If you want Stripe's UX and to deliver files yourself:

1. Create one Stripe Checkout Session per product (or per order) — either pre-generate a payment link, or generate at click-time.
2. Buyer pays → Stripe redirects back to your site with a success flag.
3. The catch: you need a webhook (checkout.session.completed) to know who paid and send them the file. A static site can't receive webhooks — you need the smallest possible backend: a single function on Cloudflare Workers / Vercel / Firebase that receives the webhook and emails the download link (e.g. via Resend/SES) or issues a signed expiring URL.

This is the "clean" architecture, but it adds real moving parts (webhook, storage, email). Not worth it at your scale.

Scheme C — Headless commerce platform

Polar (built for digital goods), or Sellix (open-source digital store you host). More powerful, but now the platform becomes your shop — you'd stop using your static site for checkout.

My recommendation for your case

Scheme A with Lemon Squeezy or Gumroad:
- Zero code: buyLink already exists in your data model
- They handle the hardest part of selling digital goods — delivery + "the buyer actually got the file"
- Lemon Squeezy also takes sales-tax/merchant-of-record complexity off you (relevant if you sell to customers in different countries)

One practical tip regardless of provider: after a buyer purchases, they need the file. If you use Stripe-only (money only), plan the delivery step explicitly — e.g., a free account-based "license key exchange" (buyer emails you their receipt → you send the link), or a private download page with an expiring link. The provider-based options make that step disappear entirely.

Churned for 9s · done 3:18 PM
