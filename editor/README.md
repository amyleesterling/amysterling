# Writing desk

Open `/editor/?post=blog%2Fmaker-station-at-home.html`. Every blog post's Edit post link opens its visual editor. The sidebar lists all 124 current posts.

The editor uses the existing page's layout inside a script-disabled iframe. Editing changes the article, title, date, description, and photo captions. Embedded apps and media are frozen while editing and restored for publication. Formatting, links, image upload/replacement, moving photos, previews, and downloadable drafts are available without opening source code.

Drafts are stored locally in IndexedDB, with a memory fallback and explicit warning when browser storage fails. Tokens never enter draft storage. The token is held in module memory for the current tab, and is sent only to GitHub's API. Closing or reloading disconnects publishing.

To connect publishing, use the editor's Connect publishing dialog. Create a fine-grained token for **only** `amyleesterling/amysterling`, with **Contents: Read and write**, and enter it in the password field. No credential belongs in the repository or in chat. GitHub account cookies cannot authenticate cross-origin API calls from a static GitHub Pages site, so the existing GitHub sign-in does not by itself connect this editor.

Publishing creates one Git commit containing the post, blog index, editor catalogue, and any uploaded photos. It reads the latest branch tree, checks the post's opening SHA, and updates the branch without force. An unrelated concurrent update is retried against the latest tree. A changed post blocks publication and keeps the local draft. Interrupted final responses are checked once before reporting an uncertain outcome. GitHub Pages then builds the site; the editor checks a version marker on the public post before reporting that it is live.

Run `python3 scripts/update_site_chrome.py` after adding posts to refresh the editor links and catalogue. Run the publishing tests with `node --test editor/tests/publish.test.mjs`.

Authenticated publication requires the owner's connection. Tests simulate successful publication, same-post conflicts, unrelated branch races, authorization failure, and an interrupted success response. Browser QA covers text and bold formatting, links, adding a photo by URL, photo captions, draft restoration, preview, and discarding the test draft.
