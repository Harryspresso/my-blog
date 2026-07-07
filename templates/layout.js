function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Runs synchronously before first paint so the correct theme is applied
// immediately - avoids a flash of the wrong theme on load.
const themeInitScript = `<script>
(function () {
  var stored = localStorage.getItem('theme');
  var theme = stored || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
})();
</script>`;

function baseLayout({ title, description, contentHtml }) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
${description ? `<meta name="description" content="${escapeHtml(description)}">\n` : ''}${themeInitScript}
<link rel="stylesheet" href="/css/styles.css">
</head>
<body>
<header class="site-header">
<a class="site-title" href="/index.html">My Blog</a>
<button id="theme-toggle" type="button" aria-label="다크 모드 전환">&#9680;</button>
</header>
<main>
${contentHtml}
</main>
<footer class="site-footer">
<p>&copy; ${new Date().getFullYear()}</p>
</footer>
<script src="/js/theme.js" defer></script>
</body>
</html>
`;
}

function postPage({ title, date, description, contentHtml }) {
  const articleHtml = `<article>
<h1>${escapeHtml(title)}</h1>
<time datetime="${escapeHtml(date)}">${escapeHtml(date)}</time>
${contentHtml}
</article>`;

  return baseLayout({ title, description, contentHtml: articleHtml });
}

function indexPage({ posts }) {
  const items = posts
    .map(
      (post) => `<li class="post-item">
<a class="post-title" href="${post.url}">${escapeHtml(post.title)}</a>
<time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
${post.description ? `<p class="post-excerpt">${escapeHtml(post.description)}</p>` : ''}
</li>`
    )
    .join('\n');

  const contentHtml = `<h1>My Blog</h1>
<ul class="post-list">
${items}
</ul>`;

  return baseLayout({ title: 'My Blog', description: '', contentHtml });
}

module.exports = { baseLayout, postPage, indexPage };
