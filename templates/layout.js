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

// basePath is '' for pages at the site root (index.html) and '../' for pages
// one level deep (posts/*.html), so every asset/nav link stays relative -
// this works unchanged under a subpath host like GitHub Pages project sites.
function baseLayout({ title, description, contentHtml, mainClass, basePath }) {
  const base = basePath || '';
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
${description ? `<meta name="description" content="${escapeHtml(description)}">\n` : ''}${themeInitScript}
<link rel="stylesheet" href="${base}css/styles.css">
</head>
<body>
<header class="site-header">
<a class="site-title" href="${base}index.html">// My Blog</a>
<button id="theme-toggle" type="button" aria-label="다크 모드 전환">&#9680;</button>
</header>
<main class="${mainClass || ''}">
${contentHtml}
</main>
<footer class="site-footer">
<p>&copy; ${new Date().getFullYear()}</p>
</footer>
<script src="${base}js/theme.js" defer></script>
</body>
</html>
`;
}

function postPage({ title, date, description, contentHtml }) {
  const basePath = '../';
  const articleHtml = `<a class="back-link" href="${basePath}index.html">&larr; 목록으로</a>
<article>
<h1>${escapeHtml(title)}</h1>
<time datetime="${escapeHtml(date)}">${escapeHtml(date)}</time>
${contentHtml}
</article>`;

  return baseLayout({ title, description, contentHtml: articleHtml, mainClass: '', basePath });
}

function indexPage({ posts }) {
  const cards = posts
    .map(
      (post) => `<article class="post-card">
<a class="post-card-title" href="${post.url}">${escapeHtml(post.title)}</a>
<time class="post-card-time" datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
${post.description ? `<p class="post-card-desc">${escapeHtml(post.description)}</p>` : ''}
</article>`
    )
    .join('\n');

  const contentHtml = `<section class="hero">
<h1>My Blog</h1>
</section>
<div class="post-grid">
${cards}
<article class="post-card">
<a class="post-card-title" href="games/2048.html">2048 게임 하기 &rarr;</a>
</article>
<article class="post-card">
<a class="post-card-title" href="games/pixel-editor.html">픽셀 아트 에디터 &rarr;</a>
</article>
<article class="post-card">
<a class="post-card-title" href="store/index.html">온라인 스토어 둘러보기 &rarr;</a>
</article>
</div>`;

  return baseLayout({ title: 'My Blog', description: '', contentHtml, mainClass: 'wide', basePath: '' });
}

module.exports = { baseLayout, postPage, indexPage };
