import {publishing} from './auth.js?v=google-1';
import {API, decodeText} from './github.js';
const $ = id => document.getElementById(id);
const key = 'amy-blog-introduction-v1';
const parser = new DOMParser();
let source, expectedSha, base, conflict = false;
function notify(text) { $('notice').textContent = text; }
function values() { return {title: $('heading').value, intro: $('intro').innerHTML, caption: $('caption').value}; }
function save() {
  if (!source) return;
  try { localStorage.setItem(key, JSON.stringify({...values(), expectedSha})); $('save-status').textContent = 'Draft saved on this device'; }
  catch { notify('This browser could not save your draft. Download it to keep a copy.'); }
}
const publisher = publishing({notify, beforeSetup: async () => save()});
function previewDocument() {
  const doc = parser.parseFromString(source, 'text/html');
  const data = values();
  doc.querySelector('.journal-heading h1').textContent = data.title;
  const copy = doc.querySelector('.journal-heading .intro');
  copy.replaceChildren(...parser.parseFromString(data.intro, 'text/html').body.childNodes);
  doc.querySelector('.journal-art figcaption').textContent = data.caption;
  doc.querySelectorAll('script,form').forEach(node => node.remove());
  const base = doc.createElement('base'); base.href = 'https://amysterling.org/blog/'; doc.head.prepend(base);
  return '<!doctype html>\n' + doc.documentElement.outerHTML;
}
for (const id of ['heading', 'intro', 'caption']) $(id).addEventListener('input', save);
$('intro').addEventListener('paste', event => { event.preventDefault(); document.execCommand('insertText', false, event.clipboardData.getData('text/plain')); });
$('intro').addEventListener('click', event => { if (event.target.closest('a')) event.preventDefault(); });
$('preview').onclick = () => { if (!source) return; $('draft-preview').srcdoc = previewDocument(); $('preview-dialog').showModal(); };
for (const button of document.querySelectorAll('[data-close]')) button.onclick = () => $(button.dataset.close).close();
$('download').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(values(), null, 2)], {type: 'application/json'}));
  const link = document.createElement('a'); link.href = url; link.download = 'blog-introduction-draft.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('reload').onclick = () => { if (confirm('Replace this device’s draft with the published version?')) { localStorage.removeItem(key); location.reload(); } };
$('publish').onclick = async () => {
  if (!source || conflict) return;
  save();
  if (!publisher.ready()) { await publisher.open(); return; }
  $('publish').disabled = true;
  try {
    const result = await publisher.call('publish', {path: 'blog/index.html', expectedSha, ...values(), version: crypto.randomUUID(), uploads: []});
    expectedSha = result.fileSha; source = result.html; localStorage.removeItem(key);
    $('save-status').textContent = 'Saved to website'; notify('Your changes are saved. The website is deploying them now.');
  } catch (error) { conflict = error.status === 409; notify(error.message); }
  finally { $('publish').disabled = conflict; }
};
try {
  const response = await fetch(API + '/contents/blog/index.html?ref=main', {cache: 'no-store'});
  if (!response.ok) throw new Error('Could not load the page. Refresh to try again.');
  const file = await response.json(); source = decodeText(file.content); expectedSha = file.sha;
  base = parser.parseFromString(source, 'text/html');
  let draft;
  try { draft = JSON.parse(localStorage.getItem(key)); } catch {}
  $('heading').value = draft?.title ?? base.querySelector('.journal-heading h1').textContent;
  $('intro').innerHTML = base.querySelector('.journal-heading .intro').innerHTML;
  if (draft?.intro) {
    const doc = parser.parseFromString(draft.intro, 'text/html');
    doc.querySelectorAll('script,iframe,object,embed,style').forEach(node => node.remove());
    doc.querySelectorAll('*').forEach(node => { for (const attr of [...node.attributes]) if (/^on/i.test(attr.name)) node.removeAttribute(attr.name); });
    $('intro').replaceChildren(...doc.body.childNodes);
  }
  $('caption').value = draft?.caption ?? base.querySelector('.journal-art figcaption').textContent;
  if (draft) { expectedSha = draft.expectedSha; conflict = file.sha !== expectedSha; }
  $('save-status').textContent = draft ? 'Draft restored' : 'Published version';
  if (conflict) notify('The page changed since this draft began. Download your draft, then reload the published version before publishing.');
  $('publish').disabled = conflict;
} catch (error) { notify(error.message); }
