import {parseHTML} from 'linkedom';
import {createHash} from 'node:crypto';
import {buildFeed} from './feed.js';

export const REPO = 'amyleesterling/amysterling';
export const API = `https://api.github.com/repos/${REPO}`;
export const origins = new Set(['https://amysterling.org', 'https://www.amysterling.org']);
export class Problem extends Error { constructor(status, message) { super(message); this.status = status; } }
export const validPost = path => typeof path === 'string' && /^blog\/(?:[a-zA-Z0-9_%.-]+\/)*[a-zA-Z0-9_%.-]+\.html$/.test(path) && !path.split('/').includes('..') && !path.endsWith('/index.html');
export const imagePath = path => /^media\/blog\/uploads\/[a-f0-9-]{36}\.(png|jpg|webp|gif)$/.test(path);
export const sha = html => createHash('sha1').update(`blob ${Buffer.byteLength(html)}\0`).update(html).digest('hex');
export const decode = file => Buffer.from(file.content.replace(/\s/g, ''), 'base64').toString('utf8');
export function owner(payload, audience, email) {
  if (!audience || !email || !payload || payload.aud !== audience || !['accounts.google.com','https://accounts.google.com'].includes(payload.iss) || payload.email_verified !== true || payload.email?.toLowerCase() !== email.toLowerCase() || !payload.sub || payload.exp * 1000 <= Date.now()) throw new Problem(403, 'This writing desk is available to Amy’s Google account only.');
  return {sub: payload.sub, email: payload.email, name: payload.name || 'Amy'};
}
export function photo(data) {
  if (!imagePath(data?.path) || typeof data.base64 !== 'string' || data.base64.length > 4194304 || !/^[A-Za-z0-9+/]*={0,2}$/.test(data.base64)) throw new Problem(400, 'Choose a PNG, JPEG, WebP, or GIF photo smaller than 3 MB.');
  const bytes = Buffer.from(data.base64, 'base64');
  if (!bytes.length || bytes.length > 3 * 1024 * 1024) throw new Problem(400, 'Photos must be smaller than 3 MB.');
  const extension = data.path.split('.').pop();
  const valid = extension === 'png' ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : extension === 'jpg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : extension === 'gif' ? /^GIF8[79]a$/.test(bytes.toString('ascii',0,6)) : bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP';
  if (!valid) throw new Problem(400, 'The photo’s file type does not match its contents.');
  return bytes;
}
const htmlDoc = html => parseHTML(html).document;
const serial = doc => '<!doctype html>\n' + doc.documentElement.outerHTML + '\n';
function meta(doc, selector, value) {
  let node = doc.querySelector(selector);
  if (!node) { node = doc.createElement('meta'); const [,attribute,key] = selector.match(/\[(name|property)="([^"]+)"\]/); node.setAttribute(attribute,key); doc.head.append(node); }
  node.setAttribute('content', value);
}
export function buildPublication(currentHTML, indexHTML, catalogueText, data) {
  const {path, title, date, description, html, version} = data;
  if (!validPost(path) || typeof title !== 'string' || !title.trim() || title.length > 500 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || typeof description !== 'string' || description.length > 1000 || typeof html !== 'string' || Buffer.byteLength(html) > 2000000 || !/^[a-f0-9-]{36}$/.test(version)) throw new Problem(400, 'Add a valid title, date, description, and post before publishing.');
  const catalogue = JSON.parse(catalogueText);
  const record = catalogue.posts.find(post => post.path === path);
  if (!record) throw new Problem(400, 'Choose an existing post from the writing desk.');
  const doc = htmlDoc(currentHTML), edited = htmlDoc(html);
  const before = doc.querySelector('article.post'), article = edited.querySelector('article.post');
  if (!before || !article || !article.querySelector('h1')) throw new Problem(400, 'This page does not contain an editable post.');
  // Only the article is writable; the server keeps the original page head, navigation and code.
  const widgets = new Set([...before.querySelectorAll('script,iframe,object,embed,style')].map(n => n.outerHTML));
  for (const node of article.querySelectorAll('script,iframe,object,embed,style')) if (!widgets.has(node.outerHTML)) throw new Problem(400, 'New embedded code cannot be added through the writing desk.');
  article.querySelectorAll('base,meta,link,form,input,button,textarea,select').forEach(n => n.remove());
  for (const node of [article,...article.querySelectorAll('*')]) for (const a of [...node.attributes]) {
    if (/^on/i.test(a.name) || ['srcdoc','contenteditable','spellcheck'].includes(a.name) || a.name.startsWith('data-editor-') || (['href','src','xlink:href','action'].includes(a.name) && /^\s*(javascript|data|vbscript):/i.test(a.value))) node.removeAttribute(a.name);
  }
  article.querySelector('h1').textContent = title.trim();
  const formatted = new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
  const eyebrow = article.querySelector('.eyebrow'), time = eyebrow?.querySelector('time');
  if (time) { time.setAttribute('datetime',date); time.textContent = formatted; }
  else if (eyebrow) for (const node of eyebrow.childNodes) if (node.nodeType === 3) node.textContent = node.textContent.replace(/[A-Za-z]+ \d{1,2}, \d{4}/,formatted);
  before.replaceWith(article);
  doc.title = title.trim()+' · Amy Sterling';
  for (const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]']) meta(doc,selector,description.trim());
  for (const selector of ['meta[property="og:title"]','meta[name="twitter:title"]']) meta(doc,selector,title.trim());
  const today = new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});
  meta(doc,'meta[property="article:published_time"]',date); meta(doc,'meta[property="article:modified_time"]',today); meta(doc,'meta[name="amy-editor-version"]',version);
  const image = article.querySelector('img')?.getAttribute('src');
  let imageURL;
  try { const url = new URL(image,'https://amysterling.org/'+path); if (image && ['https:','http:'].includes(url.protocol)) imageURL = url.href; } catch {}
  if (imageURL) for (const selector of ['meta[property="og:image"]','meta[name="twitter:image"]']) meta(doc,selector,imageURL);
  for (const node of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try { const json=JSON.parse(node.textContent); const update = item => { if(item?.['@type']==='BlogPosting') Object.assign(item,{headline:title.trim(),description:description.trim(),datePublished:date,dateModified:today}); }; if(Array.isArray(json['@graph'])) json['@graph'].forEach(update); else update(json); node.textContent=JSON.stringify(json).replace(/</g,'\\u003c'); } catch {}
  }
  const index = htmlDoc(indexHTML);
  const link = [...index.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')===path.slice(5));
  if (link) {
    const titleNode=link.querySelector('.post-title,.arch-title'), dek=link.querySelector('.post-dek,.arch-dek'), dateNode=link.querySelector('.fine'), imageNode=link.querySelector('img');
    if(titleNode) titleNode.textContent=title.trim(); if(dek) dek.textContent=description.trim(); if(dateNode) dateNode.textContent=formatted; if(imageNode && imageURL) imageNode.setAttribute('src',imageURL);
  }
  Object.assign(record,{title:title.trim(),description:description.trim(),date});
  const published = serial(doc);
  return {html:published, fileSha:sha(published), entries:[
    {path,mode:'100644',type:'blob',content:published},
    {path:'blog/index.html',mode:'100644',type:'blob',content:serial(index)},
    {path:'data/editor-posts.json',mode:'100644',type:'blob',content:JSON.stringify(catalogue,null,2)+'\n'},
    {path:'blog/feed.xml',mode:'100644',type:'blob',content:buildFeed(catalogue.posts)}
  ]};
}
function applyFrames(doc,frames) {
  if (!frames) return;
  [...doc.querySelectorAll('.journal-art img,.posts .post-link img')].forEach((img,i)=>{
    const frame = frames[i];
    if (!frame) return;
    const {x,y,shape} = frame;
    if (![x,y].every(n=>Number.isInteger(n)&&n>=0&&n<=100) || !['auto','4/5','1/1','3/2','16/9'].includes(shape)) throw new Problem(400,'Invalid image framing');
    img.style.setProperty('--x',x+'%');
    img.style.setProperty('--y',y+'%');
    if (i) img.style.setProperty('--frame',shape);
  });
}
export function buildIntroduction(currentHTML, data) {
  if (typeof data.title !== 'string' || !data.title.trim() || data.title.length > 500 ||
      typeof data.intro !== 'string' || data.intro.length > 6000 ||
      typeof data.caption !== 'string' || data.caption.length > 500 ||
      !/^[a-f0-9-]{36}$/.test(data.version || '')) throw new Problem(400, 'Add a heading, introduction, and caption.');
  const doc = htmlDoc(currentHTML);
  const heading = doc.querySelector('.journal-heading h1');
  const intro = doc.querySelector('.journal-heading .intro');
  const caption = doc.querySelector('.journal-art figcaption');
  if (!heading || !intro || !caption) throw new Problem(400, 'The blog introduction could not be found.');
  const copy = htmlDoc('<!doctype html><html><body>' + data.intro + '</body></html>');
  const allowed = new Set(['A', 'STRONG', 'EM', 'B', 'I', 'BR', 'P', 'DIV', 'SPAN']);
  for (const node of copy.body.querySelectorAll('*')) {
    if (!allowed.has(node.tagName)) throw new Problem(400, 'Use text, links, bold, or italic in the introduction.');
    const href = node.tagName === 'A' ? node.getAttribute('href') : null;
    for (const attr of [...node.attributes]) node.removeAttribute(attr.name);
    if (href) {
      let url;
      try { url = new URL(href, 'https://amysterling.org/blog/'); } catch { throw new Problem(400, 'Use a valid link.'); }
      if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) throw new Problem(400, 'Use a web address or email link.');
      node.setAttribute('href', url.href);
    }
  }
  heading.textContent = data.title.trim();
  intro.innerHTML = copy.body.innerHTML;
  caption.textContent = data.caption;
  applyFrames(doc,data.frames);
  meta(doc, 'meta[name="amy-editor-version"]', data.version);
  const html = serial(doc);
  return {html, fileSha: sha(html), entries: [{path: 'blog/index.html', mode: '100644', type: 'blob', content: html}]};
}
export async function publish({request, data, uploads=[]}) {
  if (!(validPost(data.path) || data.path === 'blog/index.html') || !/^[a-f0-9]{40}$/.test(data.expectedSha || '')) throw new Problem(400,'Choose a valid post and reload its published version.');
  for (let attempt=0;attempt<3;attempt++) {
    const ref=await request('/git/ref/heads/main'), head=ref.object.sha;
    const [commit,current,index,catalogue]=await Promise.all([request(`/git/commits/${head}`),request(`/contents/${data.path}?ref=${head}`),request(`/contents/blog/index.html?ref=${head}`),request(`/contents/data/editor-posts.json?ref=${head}`)]);
    // Retried requests after a lost response return the already committed result.
    const currentHTML=decode(current);
    if (htmlDoc(currentHTML).querySelector('meta[name="amy-editor-version"]')?.getAttribute('content')===data.version) return {sha:head,fileSha:current.sha,html:currentHTML};
    if(current.sha!==data.expectedSha) throw new Problem(409,'This post changed since you opened it. Your draft is safe. Start from the latest published version before publishing.');
    const output=data.path === 'blog/index.html' ? buildIntroduction(currentHTML,data) : buildPublication(currentHTML,decode(index),decode(catalogue),data);
    const tree=await request('/git/trees',{method:'POST',body:{base_tree:commit.tree.sha,tree:[...output.entries,...uploads]}});
    const next=await request('/git/commits',{method:'POST',body:{message:'Edit blog post: '+data.title.trim(),tree:tree.sha,parents:[head]}});
    try { await request('/git/refs/heads/main',{method:'PATCH',body:{sha:next.sha,force:false}}); return {sha:next.sha,fileSha:output.fileSha,html:output.html}; }
    catch(error) {
      if([409,422].includes(error.status) && attempt<2) continue;
      const latest=await request(`/contents/${data.path}?ref=main`).catch(()=>null);
      if(latest && htmlDoc(decode(latest)).querySelector('meta[name="amy-editor-version"]')?.getAttribute('content')===data.version) return {sha:next.sha,fileSha:latest.sha,html:decode(latest)};
      throw error;
    }
  }
  throw new Problem(409,'The site is changing right now. Your draft is safe; try again in a moment.');
}

