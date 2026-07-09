const fs = require('fs');
const path = require('path');

const { parseFrontmatter } = require('./lib/frontmatter');
const { renderMarkdown } = require('./lib/markdown');
const { postPage, indexPage } = require('./templates/layout');

const ROOT = __dirname;
const POSTS_DIR = path.join(ROOT, 'posts');
const DIST_DIR = path.join(ROOT, 'dist');
const CSS_SRC = path.join(ROOT, 'css', 'styles.css');
const JS_SRC = path.join(ROOT, 'js', 'theme.js');
const SERVE_CONFIG_SRC = path.join(ROOT, 'serve.json');
const GAMES_SRC_DIR = path.join(ROOT, 'games');
const STORE_SRC_DIR = path.join(ROOT, 'store');

function slugify(filename) {
  return filename.replace(/\.md$/, '');
}

function copyDirFlat(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  const files = fs.readdirSync(srcDir);
  for (const file of files) {
    fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file));
  }
}

function loadPosts() {
  if (!fs.existsSync(POSTS_DIR)) {
    console.warn(`No posts/ directory found at ${POSTS_DIR}`);
    return [];
  }

  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));
  const posts = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
    const { data, body } = parseFrontmatter(raw);

    if (!data.title || !data.date) {
      console.warn(`Skipping "${file}": frontmatter must include "title" and "date".`);
      continue;
    }

    if (Number.isNaN(new Date(data.date).getTime())) {
      console.warn(`Skipping "${file}": "date" value "${data.date}" is not a parseable date.`);
      continue;
    }

    const slug = slugify(file);
    posts.push({
      slug,
      title: data.title,
      date: data.date,
      description: data.description || '',
      contentHtml: renderMarkdown(body),
      url: `posts/${slug}.html`,
    });
  }

  posts.sort((a, b) => new Date(b.date) - new Date(a.date));
  return posts;
}

function main() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_DIR, 'posts'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'css'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'js'), { recursive: true });

  const posts = loadPosts();

  for (const post of posts) {
    const html = postPage(post);
    fs.writeFileSync(path.join(DIST_DIR, 'posts', `${post.slug}.html`), html);
  }

  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), indexPage({ posts }));

  fs.copyFileSync(CSS_SRC, path.join(DIST_DIR, 'css', 'styles.css'));
  fs.copyFileSync(JS_SRC, path.join(DIST_DIR, 'js', 'theme.js'));
  // `serve`'s default cleanUrls redirect drops query strings (e.g. store/product.html?id=...),
  // which breaks the store's query-param product links. Disable it via serve.json.
  fs.copyFileSync(SERVE_CONFIG_SRC, path.join(DIST_DIR, 'serve.json'));

  copyDirFlat(GAMES_SRC_DIR, path.join(DIST_DIR, 'games'));
  copyDirFlat(STORE_SRC_DIR, path.join(DIST_DIR, 'store'));

  console.log(`Built ${posts.length} post${posts.length === 1 ? '' : 's'} -> dist/`);
}

main();
