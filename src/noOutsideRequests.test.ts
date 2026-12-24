import fs from 'fs';
import path from 'path';

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');

// Anything the page loads from another host tells that host the visitor's address.
test('index.html loads nothing from another host', () => {
  const tags = read('public/index.html').replace(/<!--[\s\S]*?-->/g, '').match(/<(link|script|img|iframe)\b[^>]*>/g) || [];
  expect(tags.length).toBeGreaterThan(0);
  tags.forEach(tag => expect(tag).not.toMatch(/(href|src)\s*=\s*["']?(https?:)?\/\//));
});

test('every font file is in this repository', () => {
  const urls = read('src/fonts.css').match(/url\([^)]*\)/g) || [];
  expect(urls).toHaveLength(8);
  urls.forEach(url => {
    const file = url.replace(/^url\(['"]?|['"]?\)$/g, '');
    expect(file).toMatch(/^\.\/assets\/fonts\/.+\.woff2$/);
    expect(fs.existsSync(path.resolve(process.cwd(), 'src', file))).toBe(true);
  });
});
