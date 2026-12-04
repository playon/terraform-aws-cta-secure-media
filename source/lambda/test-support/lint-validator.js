const fs = require('fs');
const path = require('path');
const { ESLint } = require('eslint');

async function main() {
  const template = process.argv[2] || path.join(__dirname, '..', 'cta_token_validator.js.tftpl');
  // Template values are JSON literals or strings; null parses in either position.
  const source = fs.readFileSync(template, 'utf8').replace(/\$\{[a-zA-Z_][a-zA-Z0-9_]*\}/g, 'null');
  const eslint = new ESLint({ overrideConfigFile: path.join(__dirname, 'eslint.config.cjs') });
  const results = await eslint.lintText(source, { filePath: 'cta_token_validator.rendered.js' });
  const formatter = await eslint.loadFormatter('stylish');
  process.stdout.write(formatter.format(results));
  if (results.some(result => result.errorCount > 0 || result.fatalErrorCount > 0)) process.exitCode = 1;
}

main().catch(error => { console.error(error); process.exitCode = 1; });
