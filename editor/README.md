# Writing desk

Open `/editor/?post=blog%2Fmaker-station-at-home.html`. Every blog post's Edit post link opens its visual editor. The sidebar lists all 124 current posts.

The editor uses the existing page's layout inside a script-disabled iframe. Editing changes the article, title, date, description, and photo captions. Embedded apps and media are frozen while editing and restored for publication. Formatting, links, image upload/replacement, moving photos, previews, and downloadable drafts are available without opening source code.

Drafts are stored locally in IndexedDB, with a memory fallback and an explicit warning when browser storage fails. Google sign-in credentials live only in memory. No GitHub credentials reach the browser.

Choose **Sign in with Google**, then **Publish changes**. Only Amy's verified Google account can publish. A separate server at amy-writing-publisher.vercel.app verifies Google identity, mints a short-lived repository-scoped GitHub App token, and publishes to amyleesterling/amysterling. The one-time GitHub App connection is available after signing in. No personal access token is needed. See `publisher/README.md` for deployment and access revocation.

Publishing creates one Git commit containing the post, blog index, editor catalogue, RSS feed, and any uploaded photos. It reads the latest branch tree, checks the post's opening SHA, and updates the branch without force. An unrelated concurrent update is retried against the latest tree. A changed post blocks publication and keeps the local draft. Interrupted final responses are checked once before reporting an uncertain outcome. GitHub Pages then builds the site; the editor checks a version marker on the public post before reporting that it is live.

Run `python3 scripts/update_site_chrome.py` after adding posts to refresh the editor links, newsletter forms, catalogue, and RSS feed (requires Node). Run the publishing tests with `node --test editor/tests/publish.test.mjs`.

Authenticated publication requires the owner's Google sign-in and one-time website connection. Tests simulate successful publication, same-post conflicts, unrelated branch races, authorization failure, and an interrupted success response. Browser QA covers text and bold formatting, links, adding a photo by URL, photo captions, draft restoration, preview, and discarding the test draft.
