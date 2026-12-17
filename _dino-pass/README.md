# Dino Safari web pass

One $4.99 USD purchase through the existing [Dinos payment link](https://buy.stripe.com/3cIdR80IJ8vDgtMfqg3Ru02) covers both the standalone T. rex visit and all of Baby Dinosaur Zoo in a browser. Stripe displays the merchant name NEURON and calculates any applicable tax. This purchase is independent of Family Plus and the Meta Quest app.

## Before launch

Keep the existing public pages playable during setup. Keep the studio’s offline file private. The pass service will show a preview and the field guide until every sales setting is present.

1. In Stripe, select the account that owns the exact link above. Check the URL, the one-time USD price, quantity one and the product description. Use the link’s Dashboard ID beginning with `plink_` for `STRIPE_DINO_LINK_ID`. The short string in the buy.stripe.com URL is different.
2. Connect a **private** Vercel Blob store to the [soph-coco-dino-safari project](https://vercel.com/amy-sterlings-projects/soph-coco-dino-safari). Grant the Production environment access and check that the store ID or read/write token is configured. Keep customer records out of previews.
3. In Stripe Workbench, add an event destination for the account at `https://soph-coco-dino-safari.vercel.app/pass/stripe`. Send full snapshot events for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded` and `charge.dispute.created`. Use Stripe’s current stable API version.
4. In [Production environment variables](https://vercel.com/amy-sterlings-projects/soph-coco-dino-safari/settings/environment-variables) set `STRIPE_DINO_LINK_ID` and save the endpoint signing secret as a **sensitive** variable named `STRIPE_WEBHOOK_SECRET`. Keep the secret out of chat, Git, logs and client code. The runtime needs no Stripe API key. Leave `DINO_SALES_ENABLED` unset. Redeploy to load the variables.
5. Set the payment link’s after-payment redirect to `https://soph-coco-dino-safari.vercel.app/pass/complete?session_id={CHECKOUT_SESSION_ID}` with the literal placeholder. Confirm the destination and webhook against the same merchant account. If a custom domain is used, also set `PASS_ORIGIN` to its exact HTTPS origin, adjust the return address and change the host in `cutover.mjs`.
6. Verify fulfillment with a merchant-authorized transaction on that exact link. Confirm the signed event is accepted and both destinations load. Save a restore code, try it in a second browser and check that refunds revoke access. A real payment or refund requires the merchant’s authorization. Local tests use generated signatures and in-memory records. They never contact Stripe.
7. After verification set `DINO_SALES_ENABLED=1` in Production, redeploy and check both protected entries from a clean browser. Confirm the adult button opens the correct payment link. Keep all three settings and the store in the production environment only.

## How access works

The server issues a random code and sends only a digest in `client_reference_id`. A signed Stripe event for the approved live link must show a completed, paid, one-time USD checkout with a $4.99 subtotal, no shipping and no discount. A delayed payment waits for success. Direct Stripe purchases can return via their session ID. The server immediately removes that parameter from the address and looks up the independently verified payment. Returning through a URL, gallery mode, a browser setting or a headset query cannot unlock either player.

The private store holds hashed references to grants and reversals. Browser cookies are Secure and HttpOnly. A returning family can use the pass for up to 360 days in that browser before restoring with their private code. The purchase itself has no programmed expiry. **Help → My safari pass** shows the code and a sign-out option. Keep codes and Stripe return URLs private. Lost codes need adult support with proof of purchase. Never request a child's information, card details or passwords.

## Build and check

From this folder with Node.js 24 and npm, run the following.

```sh
npm ci
npm test
output="$(mktemp -d)"
node build.mjs "$output"
```

Deploy the contents of that output directory to **soph-coco-dino-safari** on Vercel. Only `public/pass.css` is static. Both HTML documents and their controllers are server-side function resources. Shared modules and artwork come from the zoo on GitHub Pages. The GLBs and WAVs load directly from that origin. Rebuild and redeploy whenever either player changes.

## Switching the two public URLs

With a verified deployment and a clean checkout, run `node cutover.mjs` from this folder. The command checks the live status and both protected pages before changing any files. It moves the four player entry files into `_dino-pass/players` and leaves top-level links and gallery posters at the original Pages addresses. Use the standard reviewed GitHub Pages release process. Confirm that both original addresses preserve view and stop bookmarks, that the two old controller paths and the underscore-prefixed folder are excluded from Pages, and that the illustrated guide and support links still work.

The gate controls the hosted experience. It does not prevent someone with the source repository or a previously downloaded copy from running a private build. Keep the native launcher’s Meta entitlement flow separate. Before a Quest Store release, confirm the launcher opens an entitled build and never sends an existing app owner to a second checkout. A query such as `?source=quest` grants no entitlement.

To pause new sales, unset `DINO_SALES_ENABLED`, redeploy and pause distribution of the underlying payment link. Preserve the webhook and store for existing pass holders. To reopen the public visits, revert the Pages cutover commit and verify both URLs.
