# Dino Safari browser pass for a Node.js host

The one-time US$4.99 web pass covers both the T. rex family and the full Jeep safari. Applicable tax is added by Stripe. This is separate from a subscription or a native Quest Store app. The current payment page displays **NEURON** and **Dinos · VR Dino Safari**. Use the Stripe account that owns that link. Never distribute the raw payment link or this server package to customers.

## Host

Use one long-running Node.js 24 service on a host that permits commercial use and offers persistent local disk. This package includes its own SQLite pass store and the two browser players. No database service or Stripe API key is necessary. An ephemeral deployment or a second instance with a different database will lose access to pass records.

1. If working from the source repository, build from the `_dino-pass` folder with `node portable/build.mjs /tmp/dino-release`. Choose a new directory outside the repository. If using the studio ZIP, extract it privately. In either case, work in the resulting folder containing `server.mjs`.
2. Run `npm ci --omit=dev --ignore-scripts` with Node.js 24. Run the service under an unprivileged account. Restrict read access to the service and create a private, persistent directory for the database, separate from the application and any public files.
3. Set `PASS_ORIGIN` to the exact HTTPS origin without a trailing slash, such as `https://safari.example.com`. Set `DINO_PASS_DB` to an absolute path on the private persistent disk, such as `/var/lib/dino/passes.sqlite`. Keep the disk across deployments. Leave `DINO_SALES_ENABLED` unset.
4. Run `npm start` behind an HTTPS reverse proxy. The service listens on `127.0.0.1:3000` by default. Set `HOST` and `PORT` if your host requires different bindings. Forward every request to Node, including media and byte ranges. Preserve Origin, cookies, Stripe-Signature, the raw request body, response cache headers and all Set-Cookie headers. Disable shared caching and omit query strings, bodies, signatures and cookies from logs. Never serve this folder as a static web root.
5. Check `/pass/status` for `{"checkout":false}`. Check `/pass` and both `/vr/trex/` and `/vr/nursery/` in a clean browser. The players should be protected on this server. Leave the existing public players available until fulfillment is verified.

## Connect Stripe privately

1. Confirm ownership of `https://buy.stripe.com/3cIdR80IJ8vDgtMfqg3Ru02` in the correct **live** Stripe account. Check the one-time USD 4.99 subtotal, fixed quantity one, no shipping, no discounts and no automatic currency conversion. Confirm the product description covers both browser experiences. The payment link’s Dashboard ID starts with `plink_`. Set that value as `STRIPE_DINO_LINK_ID` on the host.
2. Add a Stripe Workbench webhook destination for **your account**, full snapshot events, at `https://safari.example.com/pass/stripe` using your real host. Include `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded` and `charge.dispute.created`. Save the endpoint signing secret as `STRIPE_WEBHOOK_SECRET` in the host’s secret manager. Never put it in chat, source control, browser code or logs. Restart the service without enabling sales.
3. Set the payment link’s after-payment redirect to `https://safari.example.com/pass/complete?session_id={CHECKOUT_SESSION_ID}` on that same origin. Keep the literal placeholder. A redirect alone grants no access. The server waits for an independently signed and paid live checkout on this exact link.
4. With merchant approval, verify an actual transaction on the link before inviting customers. Check the webhook delivery and the private code on the return page. Open both experiences, restore the code on another browser, and verify revocation with a merchant-authorized refund. Test mode events never create live passes. If a customer paid before the endpoint was connected, confirm ownership and payment in Stripe and reconcile the payment before asking them to retry.
5. Once verified, set `DINO_SALES_ENABLED=1`, restart, verify `/pass/status` and open both entries in a clean browser. Check the adult confirmation, exact price and destination. Publish the two original entrance redirects only after this check. In the source repository use `PASS_ORIGIN=https://safari.example.com node cutover.mjs` from `_dino-pass`, substituting the selected origin. Review and release the result through GitHub Pages. The visitor-facing address is `/pass` or either protected player on the chosen domain.

The sales flag only works after a signed, eligible live payment reaches this endpoint. The database records a verification marker specific to the link, amount, currency and signing secret. A missing marker or unreadable store hides checkout. After a signing secret rotation, redeliver a verified paid event for the same link through Stripe. Redelivery will preserve prior refund and dispute decisions.

## Moving from a phone to a headset

Pay once in a phone or computer browser and save the long private pass code on the confirmation page. In the headset browser, open either visit. Choose **Already have a pass?** and **Connect with my phone**. Keep that screen open. On the paid device, go to `/pass`, choose **Add a device**, enter the eight digits shown on your own headset and approve. The headset checks every five seconds and then shows both adventures. It can also restore a saved code directly.

The eight-digit number identifies the waiting browser. It cannot unlock anything by itself. It is single use, expires in five minutes and can be cancelled on the new device. Unapproved requests are kept in memory. A restart cancels pending requests. Each approved browser has a separate private code tied to the same payment. Never approve numbers sent to you by someone else.

## Support and maintenance

- The private code restores both experiences. Anyone with a code can use it. Browsers remember it for up to 360 days. Families can save it or remove it under **My safari pass**. Never request a child’s information or a customer’s card details. Treat the return URL like a password.
- Pause new sales by unsetting `DINO_SALES_ENABLED`, restarting and deactivating the Payment Link in Stripe. Maintain the webhook and database to keep existing passes working. Reactivate the verified link before reopening sales.
- Schedule encrypted SQLite backups using the SQLite online backup API or `.backup` and test restoring a copy. A running database can contain recent transactions in its WAL file. Copying the main file alone can lose purchases. Only hashed references to payments, grants and reversals are stored.
- Monitor rejected webhook deliveries and retry failed events in Stripe. A refund or dispute disables access on subsequent requests. A late success notification cannot undo a revocation. Handle disputed or partially refunded purchases with adult support.
- Rebuild this package when either player changes. Keep the same HTTPS origin, link ID and persistent database. Do not publish the package or a standalone offline export as a download.
