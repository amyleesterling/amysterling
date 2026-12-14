import {readFile, writeFile} from 'node:fs/promises';
import {buildFeed} from '../publisher/lib/feed.js';

const catalogue = new URL('../data/editor-posts.json', import.meta.url);
const {posts} = JSON.parse(await readFile(catalogue, 'utf8'));
await writeFile(new URL('../blog/feed.xml', import.meta.url), buildFeed(posts));
