const site = 'https://amysterling.org/';

function escapeXML(text) {
  return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function buildFeed(posts) {
  // A post keeps its identity across title changes and repeat publications.
  const byPath = new Map(posts.map(post => [post.path, post]));
  const recent = [...byPath.values()].filter(post => post.date)
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20);
  const items = recent.map(({path, date, title, description}) => {
    const url = escapeXML(site + path.split('/').map(encodeURIComponent).join('/'));
    // The catalogue records only a day. Use a fixed time on that date in Boston.
    const published = new Date(date + 'T05:00:00Z').toUTCString();
    return `    <item>
      <title>${escapeXML(title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${published}</pubDate>
      <description>${escapeXML(description)}</description>
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Amy Sterling · Notes</title>
    <link>${site}blog/</link>
    <atom:link href="${site}blog/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Mapping the brain, the art around it, and things built along the way.</description>
    <language>en-US</language>
${items.join('\n')}
  </channel>
</rss>
`;
}
