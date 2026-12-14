export const REPO = 'amyleesterling/amysterling';
export const API = `https://api.github.com/repos/${REPO}`;

export function validPost(path) {
  return /^blog\/(?:[a-zA-Z0-9_%.-]+\/)*[a-zA-Z0-9_%.-]+\.html$/.test(path)
    && !path.split('/').some(part => part === '..') && !path.endsWith('/index.html');
}

export function allowedWrite(path, post) {
  return path === post || path === 'blog/index.html' || path === 'data/editor-posts.json'
    || /^media\/blog\/uploads\/[a-zA-Z0-9-]+\.(?:png|jpg|jpeg|webp|gif)$/.test(path);
}

export function encodeBytes(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 16384) text += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return btoa(text);
}

export function decodeText(base64) {
  return new TextDecoder().decode(Uint8Array.from(atob(base64.replace(/\s/g, '')), c => c.charCodeAt(0)));
}

export class ConflictError extends Error {
  constructor() { super('This post changed after you opened it. Your draft is safe. Load the latest version before publishing.'); this.name = 'ConflictError'; }
}

// One commit publishes the post, index, catalogue and photos together. Never force a branch update.
export async function publishPost({request, path, expectedSha, uploads = [], buildEntries, message}) {
  if (!validPost(path)) throw new Error('Choose a blog post from the post list.');
  const imageBlobs = [];
  for (const image of uploads) {
    if (!allowedWrite(image.path, path) || !image.path.startsWith('media/blog/uploads/')) throw new Error('Invalid photo path.');
    const blob = await request('/git/blobs', {method: 'POST', body: {encoding: 'base64', content: image.base64}});
    imageBlobs.push({path: image.path, mode: '100644', type: 'blob', sha: blob.sha});
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await request('/git/ref/heads/main');
    const head = ref.object.sha;
    const commit = await request(`/git/commits/${head}`);
    const current = await request(`/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${head}`);
    if (current.sha !== expectedSha) throw new ConflictError();
    const entries = await buildEntries(head);
    if (entries.some(entry => !allowedWrite(entry.path, path))) throw new Error('This editor can only update blog content.');
    const tree = await request('/git/trees', {method: 'POST', body: {base_tree: commit.tree.sha, tree: [...entries, ...imageBlobs]}});
    const next = await request('/git/commits', {method: 'POST', body: {message, tree: tree.sha, parents: [head]}});
    try {
      await request('/git/refs/heads/main', {method: 'PATCH', body: {sha: next.sha, force: false}});
      return {sha: next.sha};
    } catch (error) {
      if ((error.status === 409 || error.status === 422) && attempt < 2) continue;
      if (!error.status) {
        // An interrupted response can still mean success. Check once; do not blindly publish twice.
        const observed = await request('/git/ref/heads/main').catch(() => null);
        if (observed?.object.sha === next.sha) return {sha: next.sha};
        throw new Error('The publish response was interrupted. Your draft is safe; check the live post before trying again.');
      }
      throw error;
    }
  }
  throw new Error('The site is changing right now. Your draft is safe; try publishing again in a moment.');
}
