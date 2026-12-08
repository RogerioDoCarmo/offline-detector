import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const root = join(__dirname, '..');
const workspace = parse(readFileSync(join(root, 'pnpm-workspace.yaml'), 'utf8')) as {
  overrides?: Record<string, string>;
};
const lockfile = readFileSync(join(root, 'pnpm-lock.yaml'), 'utf8');

// Each entry is the first patched release of a published advisory that Dependabot cannot fix in
// a pnpm lockfile on its own. sprintf-js has no patched release, so it is deliberately absent: an override cannot fix what has no fix.
const EXPECTED: Record<string, string> = {
  'body-parser@1': '^1.20.9',
  'fast-uri': '^3.1.9',
  'cross-spawn': '^7.1.1',
  'follow-redirects': '^1.16.2',
  'http-proxy-middleware@2': '^2.0.11',
  'joi@17': '^17.13.9',
  katex: '^0.18.2',
  'markdown-it': '^15.0.3',
  'minimatch@11': '^11.0.10',
  'node-forge': '^1.4.4',
  qs: '^6.16.1',
  'postcss-selector-parser': '^7.1.8',
  'serialize-javascript': '^7.1.3',
  'smol-toml': '^1.9.0',
  tinypool: '^2.1.2',
  terser: '^5.51.3',
  uuid: '^11.1.1',
  'websocket-driver': '^0.8.3',
  'webpack-dev-server@5': '^5.2.7',
  'ws@7': '^7.5.14',
  'zod@4': '^4.6.6',
};

describe('pnpm overrides for vulnerable transitive dependencies', () => {
  it('pins exactly the patched ranges', () => {
    expect(workspace.overrides).toEqual(EXPECTED);
  });

  it('uses caret ranges only: an open-ended range resolves to the highest major', () => {
    for (const [name, range] of Object.entries(workspace.overrides ?? {})) {
      expect({ name, ok: /^\^\d+\.\d+\.\d+$/.test(range) }).toEqual({ name, ok: true });
    }
  });

  it.each([
    ['postcss-selector-parser', '7.1.6'],
    ['webpack-dev-server', '5.2.6'],
    ['katex', '0.16.47'],
    ['markdown-it', '15.0.1'],
    ['qs', '6.15.1'],
    ['qs', '6.16.0'],
    ['serialize-javascript', '6.0.2'],
    ['smol-toml', '1.8.0'],
    ['tinypool', '1.1.1'],
    ['uuid', '7.0.3'],
    ['uuid', '8.3.2'],
    ['body-parser', '1.20.8'],
    ['fast-uri', '3.1.8'],
    ['serialize-javascript', '7.1.2'],
    ['zod', '4.6.5'],
    ['node-forge', '1.4.0'],
    ['joi', '17.13.8'],
    ['follow-redirects', '1.16.1'],
    ['http-proxy-middleware', '2.0.10'],
    ['next', '16.4.3'],
    ['cross-spawn', '7.0.6'],
    ['minimatch', '11.0.8'],
    ['node-forge', '1.4.3'],
    ['terser', '5.51.2'],
    ['websocket-driver', '0.7.5'],
    ['ws', '7.5.13'],
  ])('the lockfile no longer resolves %s@%s', (name, version) => {
    expect(lockfile).not.toContain(`\n  ${name}@${version}`);
  });
});
