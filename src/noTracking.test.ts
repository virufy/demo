import fs from 'fs';
import path from 'path';

// The demo shows no consent notice, so it must not load analytics or session replay.
const trackers = /hotjar|_hjSettings|google-analytics|googletagmanager|gtag\(|react-ga\b|clarity\.ms|connect\.facebook/i;

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');

test.each(['public/index.html', 'package.json', 'src/index.tsx', 'src/start.tsx', 'src/containers/App/App.tsx'])(
  '%s loads no tracker',
  file => {
    expect(read(file)).not.toMatch(trackers);
  },
);
