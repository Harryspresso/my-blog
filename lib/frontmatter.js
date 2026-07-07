// Minimal YAML-lite frontmatter parser: only flat "key: value" pairs
// between two "---" delimiter lines. No nested objects, arrays, or
// multi-line values - intentionally simple, see CLAUDE.md.

function stripQuotes(value) {
  const trimmed = value.trim();
  const first = trimmed[0];
  const last = trimmed[trimmed.length - 1];
  if (trimmed.length >= 2 && (first === '"' || first === "'") && first === last) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(rawFileContent) {
  const lines = rawFileContent.split('\n');

  if (lines[0].trim() !== '---') {
    return { data: {}, body: rawFileContent };
  }

  let closingIndex = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      closingIndex = i;
      break;
    }
  }

  if (closingIndex === -1) {
    return { data: {}, body: rawFileContent };
  }

  const data = {};
  for (const line of lines.slice(1, closingIndex)) {
    if (!line.trim()) continue;
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;
    const key = line.slice(0, colonIndex).trim();
    const value = stripQuotes(line.slice(colonIndex + 1));
    data[key] = value;
  }

  const body = lines.slice(closingIndex + 1).join('\n');
  return { data, body };
}

module.exports = { parseFrontmatter };
