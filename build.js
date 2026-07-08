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
const GAMES_SRC_DIR = path.join(ROOT, 'games');

function slugify(filename) {
  return filename.replace(/\.md$/, '');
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
  fs.mkdirSync(path.join(DIST_DIR, 'games'), { recursive: true });

  const posts = loadPosts();

  for (const post of posts) {
    const html = postPage(post);
    fs.writeFileSync(path.join(DIST_DIR, 'posts', `${post.slug}.html`), html);
  }

  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), indexPage({ posts }));

  fs.copyFileSync(CSS_SRC, path.join(DIST_DIR, 'css', 'styles.css'));
  fs.copyFileSync(JS_SRC, path.join(DIST_DIR, 'js', 'theme.js'));

  if (fs.existsSync(GAMES_SRC_DIR)) {
    const gameFiles = fs.readdirSync(GAMES_SRC_DIR);
    for (const file of gameFiles) {
      fs.copyFileSync(path.join(GAMES_SRC_DIR, file), path.join(DIST_DIR, 'games', file));
    }
  }

  console.log(`Built ${posts.length} post${posts.length === 1 ? '' : 's'} -> dist/`);
}

main();
