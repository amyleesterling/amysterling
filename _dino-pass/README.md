> **Public entrances updated December 18, 2026.** The original nursery and T. rex pages now route to the same pass service as the share link. Only the free clearing is hosted on Pages. Sales and pass enforcement are separate. Run `node --test _dino-pass/public-entrances.test.mjs` from the repository root to check these routes. Keep the full controllers and current checkout service in the private studio workspace. This older service snapshot and its cutover instructions are historical. Do not deploy it or commit private players here.

# Dino Safari web pass

This earlier server example is for reference. Keep sales disabled. Use the studio release package for the current email-based restore flow. The example reads the full payment URL from the server variable `STRIPE_DINO_LINK_URL`. Never put an active checkout URL in source or documentation.

One $4.99 USD purchase through the existing Dinos payment link covers both the standalone T. rex visit and all of Baby Dinosaur Zoo in a browser. Stripe displays the merchant name NEURON and calculates any applicable tax. This purchase is independent of Family Plus and the Meta Quest app.

## Choose a host

Keep both existing public pages playable during setup. Keep the studio’s offline file private. Share the pass page with customers only once the complete purchase and restore flow has been verified. A Stripe Payment Link can take payment even when no pass service is listening.

* **Single Node.js service with local SQLite**. Follow the [portable setup](portable/README.md) for a commercial web host with persistent disk. This version protects both players and serves models, modules and sounds from the same server. It needs no Vercel account or separate database service.
* **Vercel**. The current deployment is a disabled preview. The [Hobby terms](https://vercel.com/legal/terms) restrict commercial use. Only perform the live setup below on an eligible plan with an authorized private store.

## Vercel setup

1. In Stripe, select the account that owns the Dinos payment link. Check the URL, the one-time USD price, quantity one and the product description. Use the link’s Dashboard ID beginning with `plink_` for `STRIPE_DINO_LINK_ID`. The short string in the buy.stripe.com URL is different.
2. Connect a **private** Vercel Blob store to the [soph-coco-dino-safari project](https://vercel.com/amy-sterlings-projects/soph-coco-dino-safari). Grant the Production environment access and check that the store ID or read/write token is configured. Keep customer records out of previews.
3. In Stripe Workbench, add an event destination for the account at `https://soph-coco-dino-safari.vercel.app/pass/stripe`. Send full snapshot events for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded` and `charge.dispute.created`. Use Stripe’s current stable API version.
4. In [Production environment variables](https://vercel.com/amy-sterlings-projects/soph-coco-dino-safari/settings/environment-variables) set `STRIPE_DINO_LINK_ID` and save the endpoint signing secret as a **sensitive** variable named `STRIPE_WEBHOOK_SECRET`. Keep the secret out of chat, Git, logs and client code. The runtime needs no Stripe API key. Leave `DINO_SALES_ENABLED` unset. Redeploy to load the variables.
5. Set the payment link’s after-payment redirect to `https://soph-coco-dino-safari.vercel.app/pass/complete?session_id={CHECKOUT_SESSION_ID}` with the literal placeholder. Confirm the destination and webhook against the same merchant account. For a custom domain, set `PASS_ORIGIN` to its exact HTTPS origin without a trailing slash. Use the same origin for webhook delivery, payment return and the public switch.
6. Test purchases and refunds in an isolated [Stripe sandbox](https://docs.stripe.com/testing). Never test with real payment details in live mode. The automated tests here use synthetic signed data. This reference version requires an existing paid event, so use the current release for a new launch.

## How access works

The server issues a random code and sends only a digest in `client_reference_id`. A signed Stripe event for the approved live link must show a completed, paid, one-time USD checkout with a $4.99 subtotal, no shipping and no discount. A delayed payment waits for success. Direct Stripe purchases can return via their session ID. The server immediately removes that parameter from the address and looks up the independently verified payment. Returning through a URL, gallery mode, a browser setting or a headset query cannot unlock either player.

The private store holds hashed references to grants and reversals. Browser cookies are Secure and HttpOnly. A returning family can use the pass for up to 360 days in that browser before restoring with their private code. The purchase itself has no programmed expiry. **Help → My safari pass** shows the code and a sign-out option. Keep codes and Stripe return URLs private. Lost codes need adult support with proof of purchase. Never request a child's information, card details or passwords.

The [single-server edition](portable/README.md#moving-from-a-phone-to-a-headset) can also pair a headset to a paid phone using an eight-digit request number. Only a browser with an active pass can approve. Request numbers last five minutes in server memory. Both editions support restoring the private pass code.

## Build and check

From this folder with Node.js 24 and npm, run the following.

```sh
npm ci
npm test
cd portable && npm ci && cd ..
node portable/host.test.mjs
output="$(mktemp -d)"
node portable/build.mjs "$output/node"
node build.mjs "$output/vercel"
```

Use only the output folder for your chosen host. In the Vercel version, only `public/pass.css` is static. Both HTML documents and their controllers are server-side function resources. Shared modules and artwork come from the zoo on GitHub Pages. The GLBs and WAVs load directly from that origin. In the portable version, only the pass CSS and ticket artwork are public. Its HTTP tests use a temporary database and synthetic signed events. Rebuild and redeploy whenever either player changes.

## Switching the two public URLs

With a verified deployment and a clean checkout, run `PASS_ORIGIN=https://safari.example.com node cutover.mjs` from this folder, substituting the real HTTPS origin. The command checks the live status and both protected pages before changing any files. It moves the four player entry files into `_dino-pass/players` and leaves top-level links and gallery posters at the original Pages addresses. Use the standard reviewed GitHub Pages release process. Confirm that both original addresses preserve view and stop bookmarks, that the two old controller paths and the underscore-prefixed folder are excluded from Pages, and that the illustrated guide and support links still work.

The gate controls the hosted experience. It does not prevent someone with the source repository or a previously downloaded copy from running a private build. Keep the native launcher’s Meta entitlement flow separate. Before a Quest Store release, confirm the launcher opens an entitled build and never sends an existing app owner to a second checkout. A query such as `?source=quest` grants no entitlement.

To pause new sales, unset `DINO_SALES_ENABLED`, redeploy and pause distribution of the underlying payment link. Preserve the webhook and store for existing pass holders. To reopen the public visits, revert the Pages cutover commit and verify both URLs.
