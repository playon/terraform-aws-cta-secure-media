const path = require('path');
const { spawnSync } = require('child_process');

function lint(source) {
  return spawnSync(process.execPath, [
    path.join(__dirname, '..', 'node_modules', '.bin', 'eslint'), '--config',
    path.join(__dirname, '..', 'test-support', 'eslint.config.cjs'),
    '--stdin', '--stdin-filename', 'cta_token_validator.rendered.js',
  ], { cwd: path.join(__dirname, '..'), input: source, encoding: 'utf8' });
}

test.each([
  'async function handler() { JSON.parse(await kvs.get("key:previous")); }',
  'async function handler() { use(1 + (await read())); }',
  'async function handler() { new Thing(await read()); }',
])('rejects await inside call or constructor arguments: %s', source => {
  const result = lint(source);
  expect(result.status).toBe(1);
  expect(result.stdout).toContain('cloudfront/no-await-in-arguments');
});

test('accepts a separate await and an await inside an argument callback', () => {
  const result = lint('async function handler() { const raw = await read(); use(raw); use(async () => await read()); }');
  expect(result.status).toBe(0);
});
