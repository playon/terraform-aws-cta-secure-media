const noAwaitInArguments = {
  meta: {
    type: 'problem',
    messages: { unsupported: 'CloudFront Functions does not support await in call arguments.' },
    schema: [],
  },
  create(context) {
    return {
      AwaitExpression(node) {
        let child = node;
        for (let parent = node.parent; parent; child = parent, parent = parent.parent) {
          if ((parent.type === 'CallExpression' || parent.type === 'NewExpression') && parent.arguments.includes(child)) {
            context.report({ node, messageId: 'unsupported' });
            return;
          }
          if (['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(parent.type)) return;
        }
      },
    };
  },
};

module.exports = [
  { ignores: ['node_modules/**', '.jest-cache/**', 'blackout_sync/node_modules/**'] },
  { files: ['**/*.js', '**/*.cjs'], languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs' } },
  {
    files: ['cta_token_validator.rendered.js'],
    languageOptions: { sourceType: 'module' },
    plugins: { cloudfront: { rules: { 'no-await-in-arguments': noAwaitInArguments } } },
    rules: { 'cloudfront/no-await-in-arguments': 'error' },
  },
];
