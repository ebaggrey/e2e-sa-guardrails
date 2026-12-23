// E2E-SA ESLint rule: no-plain-properties-for-state
// Components must use Signals for state, not plain properties.
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Components must use Signals for state, not plain properties',
    },
    messages: {
      plainProperty:
        'Component uses plain property "{{name}}" for state. Use a Signal instead.',
    },
  },
  create(context) {
    return {
      ClassDeclaration(node) {
        if (!node.id || !node.id.name.endsWith('Component')) {
          return;
        }
        for (const member of node.body.body) {
          if (
            member.type === 'PropertyDefinition' &&
            member.key &&
            member.key.name &&
            member.key.name !== 'form' &&
            member.key.name !== 'priorities'
          ) {
            if (!member.value || member.value.type !== 'CallExpression') {
              context.report({
                node: member,
                messageId: 'plainProperty',
                data: { name: member.key.name },
              });
            }
          }
        }
      },
    };
  },
};