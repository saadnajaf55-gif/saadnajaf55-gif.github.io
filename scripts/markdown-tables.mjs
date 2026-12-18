import { defineHastPlugin } from 'satteri';

// Preserve native table semantics while providing a keyboard-scrollable container.
export default defineHastPlugin({
  name: 'accessible-blog-markdown',
  element: {
    filter: ['table', 'pre'],
    visit(node, context) {
      const table = node.tagName === 'table';
      context.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['article-scroll'],
          tabIndex: 0,
          role: 'region',
          ariaLabel: table
            ? 'Article table — scroll to view all columns'
            : 'Code example — scroll to view all text',
        },
        children: [],
      });
    },
  },
});
