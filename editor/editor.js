import {API, validPost, encodeBytes, decodeText, publishPost, ConflictError} from './github.js';

const $ = id => document.getElementById(id);
const parser = new DOMParser();
const frame = $('page-editor');
const state = {posts: [], path: '', source: '', sha: '', base: null, uploads: [], range: null, image: null, dirty: false, version: 0, saved: -1, conflict: false, publishing: false};
let token = ''; // Deliberately never persisted, placed in a URL, or included in a draft.
let saveTimer;
let liveTimer;
let dbPromise;
let loadGeneration = 0;
const memoryDrafts = new Map();

function notify(message, error = false) {
  $('notice').hidden = !message;
  $('notice').textContent = message;
  $('notice').classList.toggle('error', error);
}
function status(message) { $('save-status').textContent = message; }
function postURL(path = state.path) { return new URL('/' + path, location.origin).href; }
function contentPath(path, ref = 'main') { return `/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(ref)}`; }

async function request(path, {method = 'GET', body} = {}, credential = token) {
  const headers = {Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28'};
  if (credential) headers.Authorization = `Bearer ${credential}`;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(API + path, {method, headers, body: body ? JSON.stringify(body) : undefined, credentials: 'omit', cache: 'no-store'});
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(response.status === 401 ? 'That publishing token was not accepted.' : response.status === 403 ? 'GitHub did not allow this request. Check that your token has Contents: Read and write for amysterling, or connect publishing if the public read limit was reached.' : data.message || `GitHub returned ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function database() {
  if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
    const open = indexedDB.open('amy-writing-desk', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('drafts', {keyPath: 'path'});
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  return dbPromise;
}
async function readDraft(path) {
  if (memoryDrafts.has(path)) return memoryDrafts.get(path);
  try {
    const db = await database();
    return await new Promise((resolve, reject) => { const op = db.transaction('drafts').objectStore('drafts').get(path); op.onsuccess = () => resolve(op.result); op.onerror = () => reject(op.error); });
  } catch { return null; }
}
async function storeDraft(draft) {
  memoryDrafts.set(draft.path, draft);
  const db = await database();
  await new Promise((resolve, reject) => {
    const tx = db.transaction('drafts', 'readwrite');
    tx.objectStore('drafts').put(draft);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
async function deleteDraft(path) {
  memoryDrafts.delete(path);
  try { const db = await database(); await new Promise((resolve, reject) => { const tx = db.transaction('drafts', 'readwrite'); tx.objectStore('drafts').delete(path); tx.oncomplete = resolve; tx.onerror = reject; }); } catch {}
}

async function blobSHA(text) {
  const bytes = new TextEncoder().encode(text);
  const header = new TextEncoder().encode(`blob ${bytes.length}\0`);
  const complete = new Uint8Array(header.length + bytes.length); complete.set(header); complete.set(bytes, header.length);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', complete));
  return [...digest].map(b => b.toString(16).padStart(2, '0')).join('');
}

function renderPosts() {
  const search = $('post-search').value.toLowerCase();
  $('post-list').replaceChildren();
  for (const post of state.posts.filter(p => (p.title + ' ' + p.date).toLowerCase().includes(search))) {
    const button = document.createElement('button'); button.className = 'post-choice'; button.classList.toggle('active', post.path === state.path);
    button.textContent = post.title;
    const date = document.createElement('small'); date.textContent = post.date; button.append(date);
    button.addEventListener('click', async () => { await saveDraft(); await loadPost(post.path); if (matchMedia('(max-width:700px)').matches) $('post-list').closest('details').open = false; });
    $('post-list').append(button);
  }
  $('post-count').textContent = state.posts.length;
}

function sourceDate(doc, entry) {
  return doc.querySelector('article.post time')?.getAttribute('datetime')?.slice(0, 10) || entry.date || '';
}

async function loadPost(path, discard = false) {
  if (!validPost(path) || !state.posts.some(p => p.path === path) || state.publishing) return;
  const generation = ++loadGeneration;
  $('writing').inert = true;
  clearTimeout(saveTimer); clearTimeout(liveTimer);
  status('Opening post…'); notify(''); $('publish').disabled = true; $('preview').disabled = true;
  try {
    let html, sha;
    try { const file = await request(contentPath(path)); html = decodeText(file.content); sha = file.sha; }
    catch (error) {
      const response = await fetch(postURL(path) + '?editor-source=1', {cache: 'no-store'});
      if (!response.ok) throw error;
      html = await response.text(); sha = await blobSHA(html);
    }
    const base = parser.parseFromString(html, 'text/html');
    if (!base.querySelector('article.post')) throw new Error('This page does not contain an editable blog post.');
    const entry = state.posts.find(p => p.path === path);
    const draft = discard ? null : await readDraft(path);
    if (generation !== loadGeneration) return;
    Object.assign(state, {path, source: html, sha, base, uploads: [], range: null, image: null, dirty: false, version: 0, saved: 0, conflict: false});
    $('post-title').value = base.querySelector('article.post h1')?.textContent || entry.title;
    $('post-date').value = sourceDate(base, entry);
    $('post-description').value = base.querySelector('meta[name="description"]')?.content || entry.description || '';
    let article = null;
    if (draft) {
      $('post-title').value = draft.title; $('post-date').value = draft.date; $('post-description').value = draft.description;
      state.uploads = draft.uploads || []; article = draft.article; state.dirty = true;
      state.conflict = draft.baseSha !== sha;
      // Keep the original version against which this draft was written.
      state.sha = draft.baseSha;
      notify(state.conflict ? 'The published post changed since this draft began. Your local draft is restored. Publishing is paused until you start from the latest version; download this draft first if you want to keep both.' : 'Your local draft has been restored. The published post is unchanged.', state.conflict);
    }
    $('writing').hidden = false; $('empty').hidden = true;
    $('view-post').href = postURL();
    document.title = 'Edit: ' + $('post-title').value + ' · Amy Sterling';
    history.replaceState(null, '', '?post=' + encodeURIComponent(path));
    renderEditable(article);
    $('preview').disabled = false; $('publish').disabled = state.conflict;
    status(draft ? 'Draft restored on this device' : 'Published version');
    renderPosts();
  } catch (error) { if (generation === loadGeneration) { notify(error.message, true); status('Could not open post'); } }
  finally { if (generation === loadGeneration) $('writing').inert = false; }
}

function preserveMap() {
  return [...state.base.querySelector('article.post').querySelectorAll('iframe,script,object,embed')];
}

function prepareDocument(html, editing) {
  const doc = parser.parseFromString(html, 'text/html');
  doc.querySelectorAll('base').forEach(el => el.remove());
  const base = doc.createElement('base'); base.href = postURL(); doc.head.prepend(base);
  doc.querySelectorAll('script').forEach(el => el.remove());
  doc.querySelectorAll('*').forEach(el => { for (const attr of [...el.attributes]) if (/^on/i.test(attr.name) || ((attr.name === 'href' || attr.name === 'src') && /^\s*javascript:/i.test(attr.value))) el.removeAttribute(attr.name); });
  doc.querySelectorAll('iframe,object,embed').forEach(el => { const card = doc.createElement('div'); card.className = 'editor-widget'; card.textContent = (el.title || 'Interactive content') + ' — kept in your published post'; el.replaceWith(card); });
  doc.querySelectorAll('img').forEach(image => { const upload = state.uploads.find(u => image.getAttribute('src') === '/' + u.path); if (upload) image.src = `data:${upload.mime};base64,${upload.base64}`; });
  const style = doc.createElement('style');
  style.textContent = `.editor-widget{padding:30px;margin:22px 0;border:1px dashed #98b7c5;border-radius:8px;background:#edf5f8;color:#355b6c;font:16px/1.5 system-ui}.editor-selected-photo{outline:3px solid #219ac4!important;outline-offset:5px}.post-photo{margin:1.4em 0}.post-photo img{width:100%;height:auto}.post-photo figcaption{font:14px/1.5 system-ui;margin-top:9px}`;
  if (editing) style.textContent += `.top,.foot,.recipe-bar,.post-meta-row,.post>.eyebrow,.post h1.blog-title,.post-origin,.post-nav,.post>p.fine{display:none!important}.blog{padding:28px 24px!important;max-width:1000px!important}article.post{outline:none;min-height:420px}article.post p,article.post li,article.post h2,article.post h3,article.post figcaption{cursor:text}article.post p:focus,article.post h2:focus{outline:none}body{overflow-x:hidden}.maker-lead{margin-top:0!important}`;
  doc.head.append(style);
  return doc;
}

function renderEditable(draftArticle) {
  const doc = prepareDocument(state.source, true);
  let article = doc.querySelector('article.post');
  // Use the original nodes as placeholders so embedded apps cannot run inside the editor.
  const sourceArticle = draftArticle ? parser.parseFromString(draftArticle, 'text/html').querySelector('article.post') : state.base.querySelector('article.post').cloneNode(true);
  if (!sourceArticle) throw new Error('The saved draft could not be opened. Download it before starting from the published version.');
  const work = doc.importNode(sourceArticle, true);
  const originals = preserveMap();
  work.querySelectorAll('iframe,script,object,embed').forEach((el, index) => {
    const key = originals.findIndex(n => n.outerHTML === el.outerHTML);
    if (key < 0) { el.remove(); return; }
    const placeholder = doc.createElement('div'); placeholder.className = 'editor-widget'; placeholder.dataset.editorPreserve = String(key); placeholder.contentEditable = 'false'; placeholder.textContent = (el.title || (el.tagName === 'SCRIPT' ? 'Embedded media' : 'Interactive content')) + ' — kept in your published post'; el.replaceWith(placeholder);
  });
  work.querySelectorAll('*').forEach(el => { for (const attr of [...el.attributes]) if (/^on/i.test(attr.name) || ((attr.name === 'href' || attr.name === 'src') && /^\s*javascript:/i.test(attr.value))) el.removeAttribute(attr.name); });
  for (const image of work.querySelectorAll('img')) {
    const upload = state.uploads.find(u => image.getAttribute('src') === '/' + u.path);
    if (upload) { image.src = `data:${upload.mime};base64,${upload.base64}`; image.dataset.editorUpload = upload.path; }
  }
  work.contentEditable = 'true'; work.spellcheck = true;
  work.setAttribute('role', 'textbox'); work.setAttribute('aria-label', 'Post body'); work.setAttribute('aria-multiline', 'true');
  work.querySelectorAll('.post-meta-row,h1,.post-origin,.post-nav,.maker-play').forEach(el => { el.contentEditable = 'false'; });
  article.replaceWith(work);
  frame.onload = () => wireFrame();
  frame.srcdoc = '<!doctype html>\n' + doc.documentElement.outerHTML;
}

function wireFrame() {
  const doc = frame.contentDocument;
  doc.addEventListener('selectionchange', () => {
    const selection = doc.getSelection();
    if (selection?.rangeCount && doc.querySelector('article.post')?.contains(selection.anchorNode)) state.range = selection.getRangeAt(0).cloneRange();
  });
  doc.addEventListener('input', markChanged);
  doc.addEventListener('click', event => {
    const image = event.target.closest('article.post img');
    if (image) { event.preventDefault(); openPhoto(image); return; }
    if (event.target.closest('a')) event.preventDefault();
  });
  doc.addEventListener('paste', event => {
    const file = [...(event.clipboardData?.files || [])].find(f => /^image\/(png|jpeg|webp|gif)$/.test(f.type));
    if (file) { event.preventDefault(); insertFile(file).catch(error => notify(error.message, true)); return; }
    const html = event.clipboardData?.getData('text/html');
    if (html) { event.preventDefault(); command('insertHTML', cleanPaste(html)); }
  });
}

function cleanPaste(html) {
  const doc = parser.parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,iframe,object,embed,svg,math,form,input,button,link,meta').forEach(el => el.remove());
  const allowed = new Set(['P','DIV','BR','STRONG','B','EM','I','U','S','UL','OL','LI','H2','H3','H4','BLOCKQUOTE','A','SPAN']);
  for (const el of [...doc.body.querySelectorAll('*')].reverse()) {
    if (!allowed.has(el.tagName)) { el.replaceWith(...el.childNodes); continue; }
    const href = el.tagName === 'A' ? safeLink(el.getAttribute('href')) : null;
    for (const attr of [...el.attributes]) el.removeAttribute(attr.name);
    if (href) el.setAttribute('href', href);
  }
  return doc.body.innerHTML;
}

function focusSelection() {
  frame.contentWindow.focus();
  if (state.range) { try { const selection = frame.contentDocument.getSelection(); selection.removeAllRanges(); selection.addRange(state.range); } catch {} }
}
function command(name, value = null) {
  if (!state.path) return;
  focusSelection(); frame.contentDocument.execCommand(name, false, value); markChanged();
}

function cleanArticle() {
  const article = frame.contentDocument.querySelector('article.post').cloneNode(true);
  for (const attr of ['role','aria-label','aria-multiline']) {
    const original = state.base.querySelector('article.post').getAttribute(attr);
    if (original === null) article.removeAttribute(attr); else article.setAttribute(attr, original);
  }
  const originals = preserveMap();
  article.querySelectorAll('[data-editor-preserve]').forEach(el => {
    const original = originals[Number(el.dataset.editorPreserve)];
    if (original) el.replaceWith(original.cloneNode(true)); else el.remove();
  });
  article.querySelectorAll('[data-editor-upload]').forEach(el => { el.setAttribute('src', '/' + el.dataset.editorUpload); });
  for (const el of [article, ...article.querySelectorAll('*')]) {
    el.removeAttribute('contenteditable'); el.removeAttribute('spellcheck'); el.classList.remove('editor-selected-photo');
    for (const attr of [...el.attributes]) if (attr.name.startsWith('data-editor-') || /^on/i.test(attr.name) || ((attr.name === 'href' || attr.name === 'src') && /^\s*javascript:/i.test(attr.value))) el.removeAttribute(attr.name);
  }
  return article;
}

function draftSnapshot() {
  return {path: state.path, baseSha: state.sha, title: $('post-title').value, date: $('post-date').value, description: $('post-description').value, article: cleanArticle().outerHTML, uploads: state.uploads, updated: new Date().toISOString()};
}
async function saveDraft() {
  clearTimeout(saveTimer);
  if (!state.path || !state.dirty || !frame.contentDocument?.querySelector('article.post')) return;
  const version = state.version, path = state.path;
  try {
    await storeDraft(draftSnapshot());
    if (path === state.path && version === state.version) { state.saved = version; if (!state.publishing) status('Draft saved on this device'); }
  } catch { status('Draft not saved — download before closing'); notify('Draft storage is unavailable in this browser. You can keep editing, publish, or download your draft before closing this tab.', true); }
}
function markChanged() {
  state.dirty = true; state.version++; status('Saving draft…');
  clearTimeout(saveTimer); saveTimer = setTimeout(saveDraft, 500);
}

function safeLink(value) {
  if (!value) return '';
  try { const url = new URL(value.trim(), postURL()); return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
function safeImage(value) {
  try { const url = new URL(value.trim(), postURL()); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}

function openPhoto(image = null) {
  state.image = image;
  frame.contentDocument.querySelectorAll('.editor-selected-photo').forEach(el => el.classList.remove('editor-selected-photo'));
  image?.classList.add('editor-selected-photo');
  $('photo-file').value = ''; $('photo-error').textContent = '';
  $('photo-url').value = image && !image.dataset.editorUpload ? image.src : '';
  $('photo-alt').value = image?.alt || '';
  $('photo-caption').value = image?.closest('figure')?.querySelector('figcaption')?.textContent || '';
  for (const id of ['photo-up','photo-down','photo-remove']) $(id).hidden = !image;
  $('photo-dialog').showModal();
}

async function uploadRecord(file) {
  const extensions = {'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'};
  if (!extensions[file.type]) throw new Error('Choose a PNG, JPEG, WebP, or GIF photo.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Please choose a photo smaller than 10 MB.');
  const base64 = encodeBytes(new Uint8Array(await file.arrayBuffer()));
  const image = {path: `media/blog/uploads/${crypto.randomUUID()}.${extensions[file.type]}`, base64, mime: file.type};
  state.uploads.push(image); return image;
}
function insertFigure(image) {
  const doc = frame.contentDocument;
  const figure = doc.createElement('figure'); figure.className = 'post-photo'; figure.append(image);
  const node = state.range?.startContainer;
  const element = node?.nodeType === 1 ? node : node?.parentElement;
  const block = element?.closest('p,h2,h3,h4,blockquote,figure,ul,ol');
  if (block && doc.querySelector('article.post').contains(block)) block.after(figure);
  else (doc.querySelector('article.post .post-html:last-of-type') || doc.querySelector('article.post')).append(figure);
  return figure;
}
async function insertFile(file) {
  const record = await uploadRecord(file);
  const image = frame.contentDocument.createElement('img'); image.src = `data:${record.mime};base64,${record.base64}`; image.dataset.editorUpload = record.path; image.alt = '';
  insertFigure(image); markChanged(); openPhoto(image);
}

function humanDate(date) { return new Intl.DateTimeFormat('en-US', {year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(date + 'T12:00:00Z')); }
function setMeta(doc, selector, attribute, value) {
  let meta = doc.querySelector(selector);
  if (!meta) { meta = doc.createElement('meta'); const match = selector.match(/\[(name|property)="([^"]+)"\]/); if (!match) return; meta.setAttribute(match[1], match[2]); doc.head.append(meta); }
  meta.setAttribute(attribute, value);
}
function publishedDocument(version = '') {
  const doc = parser.parseFromString(state.source, 'text/html');
  const article = doc.importNode(cleanArticle(), true);
  doc.querySelector('article.post').replaceWith(article);
  const title = $('post-title').value.trim(), date = $('post-date').value, description = $('post-description').value.trim();
  if (!title || !date) throw new Error('Add a title and publication date before publishing.');
  article.querySelector('h1').textContent = title;
  const eyebrow = article.querySelector('.eyebrow');
  const time = eyebrow?.querySelector('time');
  if (time) { time.dateTime = date; time.textContent = humanDate(date); }
  else if (eyebrow) for (const node of eyebrow.childNodes) if (node.nodeType === 3 && /[A-Za-z]+ \d{1,2}, \d{4}/.test(node.textContent)) node.textContent = node.textContent.replace(/[A-Za-z]+ \d{1,2}, \d{4}/, humanDate(date));
  doc.title = title + ' · Amy Sterling';
  for (const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]']) setMeta(doc, selector, 'content', description);
  for (const selector of ['meta[property="og:title"]','meta[name="twitter:title"]']) setMeta(doc, selector, 'content', title);
  setMeta(doc, 'meta[property="article:published_time"]', 'content', date);
  const today = new Date().toLocaleDateString('en-CA', {timeZone:'America/New_York'});
  setMeta(doc, 'meta[property="article:modified_time"]', 'content', today);
  if (version) setMeta(doc, 'meta[name="amy-editor-version"]', 'content', version);
  const firstImage = article.querySelector('img')?.getAttribute('src');
  if (firstImage && !firstImage.startsWith('data:')) for (const selector of ['meta[property="og:image"]','meta[name="twitter:image"]']) setMeta(doc, selector, 'content', new URL(firstImage, postURL()).href);
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const json = JSON.parse(script.textContent);
      const update = item => { if (item?.['@type'] === 'BlogPosting') { item.headline = title; item.description = description; item.datePublished = date; item.dateModified = today; } };
      if (Array.isArray(json['@graph'])) json['@graph'].forEach(update); else update(json);
      script.textContent = JSON.stringify(json).replace(/</g, '\\u003c');
    } catch {}
  }
  return '<!doctype html>\n' + doc.documentElement.outerHTML + '\n';
}

function preview() {
  try { const html = publishedDocument(); const doc = prepareDocument(html, false); $('draft-preview').srcdoc = '<!doctype html>\n' + doc.documentElement.outerHTML; $('preview-dialog').showModal(); }
  catch (error) { notify(error.message, true); }
}

async function publish() {
  if (state.publishing || state.conflict) return;
  if (!token) { $('connect-error').textContent = ''; $('connect-dialog').showModal(); return; }
  let html, version;
  try { version = crypto.randomUUID(); html = publishedDocument(version); } catch (error) { notify(error.message, true); return; }
  state.publishing = true; $('writing').inert = true; document.querySelector('.sidebar').inert = true; $('connect').disabled = true; $('preview').disabled = true;
  await saveDraft(); $('publish').disabled = true; status('Publishing…'); notify('');
  const uploads = state.uploads.filter(u => html.includes('/' + u.path));
  try {
    const result = await publishPost({request, path: state.path, expectedSha: state.sha, uploads, message: 'Edit blog post: ' + $('post-title').value.trim(), buildEntries: async head => {
      const [indexFile, catalogueFile] = await Promise.all([request(contentPath('blog/index.html', head)), request(contentPath('data/editor-posts.json', head))]);
      const index = parser.parseFromString(decodeText(indexFile.content), 'text/html');
      const relative = state.path.slice(5);
      const link = [...index.querySelectorAll('a[href]')].find(a => a.getAttribute('href') === relative);
      if (link) {
        const title = link.querySelector('.post-title,.arch-title'); if (title) title.textContent = $('post-title').value.trim();
        const dek = link.querySelector('.post-dek,.arch-dek'); if (dek) dek.textContent = $('post-description').value.trim();
        const date = link.querySelector('.fine'); if (date) date.textContent = humanDate($('post-date').value);
        const image = link.querySelector('img'); const first = parser.parseFromString(html, 'text/html').querySelector('article.post img'); if (image && first) image.setAttribute('src', new URL(first.getAttribute('src'), postURL()).href);
      }
      const catalogue = JSON.parse(decodeText(catalogueFile.content));
      const record = catalogue.posts.find(p => p.path === state.path);
      if (!record) throw new Error('This post is missing from the editor catalogue. Your draft is safe.');
      Object.assign(record, {title: $('post-title').value.trim(),date: $('post-date').value,description: $('post-description').value.trim()});
      return [{path:state.path,mode:'100644',type:'blob',content:html},{path:'blog/index.html',mode:'100644',type:'blob',content:'<!doctype html>\n'+index.documentElement.outerHTML+'\n'},{path:'data/editor-posts.json',mode:'100644',type:'blob',content:JSON.stringify(catalogue,null,2)+'\n'}];
    }});
    state.sha = await blobSHA(html); state.source = html; state.base = parser.parseFromString(html,'text/html'); state.dirty = false; state.saved = state.version; state.uploads = [];
    await deleteDraft(state.path);
    Object.assign(state.posts.find(p => p.path === state.path), {title:$('post-title').value.trim(),date:$('post-date').value,description:$('post-description').value.trim()}); renderPosts();
    status('Saved to website • publishing'); notify('Your changes are saved. The website is publishing them now; you can keep this tab open to see when they are live.');
    $('view-post').href = postURL() + '?v=' + version;
    renderEditable(null);
    watchLive(state.path, version, result.sha);
  } catch (error) {
    if (error instanceof ConflictError) state.conflict = true;
    notify(error.message, true); status('Draft kept on this device');
  } finally { state.publishing = false; $('writing').inert = false; document.querySelector('.sidebar').inert = false; $('connect').disabled = false; $('preview').disabled = false; $('publish').disabled = state.conflict; }
}

function watchLive(path, version, commit, attempts = 0) {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(async () => {
    if (state.path !== path || state.dirty) return;
    try {
      const response = await fetch(postURL(path) + '?v=' + version, {cache:'no-store'});
      const html = await response.text();
      if (parser.parseFromString(html,'text/html').querySelector('meta[name="amy-editor-version"]')?.content === version) { status('Live on your website'); notify('Published! Your updated post is live.'); return; }
    } catch {}
    if (attempts < 18) watchLive(path, version, commit, attempts + 1);
    else { status('Saved • website still publishing'); notify('Your changes are saved to GitHub. The website is still publishing; your draft does not need to be submitted again.'); }
  }, 8000);
}

$('post-search').addEventListener('input', renderPosts);
for (const id of ['post-title','post-date','post-description']) $(id).addEventListener('input', markChanged);
document.querySelectorAll('[data-command]').forEach(button => { button.addEventListener('mousedown', e => e.preventDefault()); button.addEventListener('click', () => command(button.dataset.command)); });
$('block-type').addEventListener('change', e => command('formatBlock', e.target.value));
$('add-photo').addEventListener('click', () => openPhoto());
$('preview').addEventListener('click', preview);
$('publish').addEventListener('click', publish);
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).close()));
$('connect').addEventListener('click', () => { if (token) { token = ''; $('connect').textContent = 'Connect publishing'; notify('Publishing disconnected. Your draft is still saved on this device.'); } else { $('connect-error').textContent = ''; $('connect-dialog').showModal(); } });
$('connect-form').addEventListener('submit', async event => {
  event.preventDefault(); const value = $('github-token').value.trim(); $('github-token').value = '';
  if (!value.startsWith('github_pat_')) { $('connect-error').textContent = 'Use a fine-grained GitHub token limited to the amysterling repository.'; return; }
  const button = event.submitter; button.disabled = true; $('connect-error').textContent = 'Connecting…';
  try { const repo = await request('', {}, value); if (!repo.permissions?.push) throw new Error('This account does not have permission to publish to amysterling.'); token = value; $('connect-dialog').close(); $('connect').textContent = 'Disconnect publishing'; notify('Publishing connected for this tab. Review your changes, then choose Publish changes.'); }
  catch (error) { $('connect-error').textContent = error.message; }
  finally { button.disabled = false; }
});
$('photo-form').addEventListener('submit', async event => {
  event.preventDefault(); $('photo-error').textContent = '';
  try {
    const file = $('photo-file').files[0]; let image = state.image; const doc = frame.contentDocument;
    const previousImage = image?.src, wrappingLink = image?.parentElement.tagName === 'A' ? image.parentElement : null;
    const upload = file ? await uploadRecord(file) : null;
    const url = $('photo-url').value.trim();
    if (!upload && url && !safeImage(url)) throw new Error('Use an http or https image address.');
    if (!image && !upload && !url) throw new Error('Choose a photo or enter its web address.');
    if (!image) { image = doc.createElement('img'); insertFigure(image); }
    if (upload) { image.src = `data:${upload.mime};base64,${upload.base64}`; image.dataset.editorUpload = upload.path; for (const attr of ['width','height','srcset','sizes']) image.removeAttribute(attr); }
    else if (url && safeImage(url) !== image.src) { image.src = safeImage(url); delete image.dataset.editorUpload; for (const attr of ['width','height','srcset','sizes']) image.removeAttribute(attr); }
    if (wrappingLink && wrappingLink.href === previousImage) wrappingLink.setAttribute('href', upload ? '/' + upload.path : image.src);
    image.alt = $('photo-alt').value;
    let figure = image.closest('figure');
    if (!figure && $('photo-caption').value.trim()) { figure = doc.createElement('figure'); figure.className = 'post-photo'; const wrapper = image.parentElement.tagName === 'A' ? image.parentElement : image; wrapper.replaceWith(figure); figure.append(wrapper); }
    if (figure) { let caption = figure.querySelector('figcaption'); if (!caption && $('photo-caption').value.trim()) { caption = doc.createElement('figcaption'); caption.className = 'fine'; figure.append(caption); } if (caption) caption.textContent = $('photo-caption').value; }
    markChanged(); $('photo-dialog').close();
  } catch (error) { $('photo-error').textContent = error.message; }
});
$('photo-up').addEventListener('click', () => { const el = state.image?.closest('figure') || state.image; if (el?.previousElementSibling) { el.previousElementSibling.before(el); markChanged(); } });
$('photo-down').addEventListener('click', () => { const el = state.image?.closest('figure') || state.image; if (el?.nextElementSibling) { el.nextElementSibling.after(el); markChanged(); } });
$('photo-remove').addEventListener('click', () => { (state.image?.closest('figure') || state.image)?.remove(); markChanged(); $('photo-dialog').close(); });
$('add-link').addEventListener('click', () => { $('link-error').textContent = ''; $('link-url').value = ''; $('link-dialog').showModal(); });
$('link-form').addEventListener('submit', event => { event.preventDefault(); const url = safeLink($('link-url').value); if (!url) { $('link-error').textContent = 'Use a web address or mailto: email link.'; return; } $('link-dialog').close(); command('createLink', url); });
$('download-draft').addEventListener('click', () => {
  try {
    const doc = parser.parseFromString(publishedDocument(), 'text/html');
    doc.querySelectorAll('base').forEach(el => el.remove());
    const base = doc.createElement('base'); base.href = postURL(); doc.head.prepend(base);
    doc.querySelectorAll('img').forEach(image => { const upload = state.uploads.find(u => image.getAttribute('src') === '/' + u.path); if (upload) image.src = `data:${upload.mime};base64,${upload.base64}`; });
    const html = '<!doctype html>\n' + doc.documentElement.outerHTML;
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([html], {type:'text/html'})); link.download = state.path.split('/').pop(); link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch (error) { notify(error.message,true); }
});
$('discard-draft').addEventListener('click', async () => { if (confirm('Start from the published version? This replaces the draft saved on this device. Download your draft first if you want to keep it.')) { await deleteDraft(state.path); await loadPost(state.path, true); } });
window.addEventListener('beforeunload', event => { if (state.dirty && state.saved !== state.version) { event.preventDefault(); event.returnValue = ''; } });

try {
  const response = await fetch('/data/editor-posts.json', {cache:'no-store'});
  if (!response.ok) throw new Error('The post list could not be loaded. Refresh the editor in a moment.');
  state.posts = (await response.json()).posts.sort((a,b) => b.date.localeCompare(a.date));
  renderPosts();
  const path = new URLSearchParams(location.search).get('post');
  if (path) { await loadPost(path); if (matchMedia('(max-width:700px)').matches) $('post-list').closest('details').open = false; }
} catch (error) { notify(error.message,true); status('Could not load posts'); }
