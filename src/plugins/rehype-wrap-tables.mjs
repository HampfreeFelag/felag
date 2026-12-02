/**
 * Wraps every <table> in the article content with a scrollable div wrapper.
 *
 * Markdown tables can be wide on mobile, causing horizontal overflow of the viewport.
 * By wrapping each table in a div with overflow-x: auto, we enable horizontal scrolling
 * while keeping the table layout intact (display: table must stay).
 *
 * Usage: <div class="table-wrapper"><table>...</table></div>
 */
import { visitParents } from 'unist-util-visit-parents';

export function rehypeWrapTables() {
	return (tree) => {
		visitParents(tree, 'element', (node, parents) => {
			if (node.tagName !== 'table' || !node.children?.length) return;

			const parent = parents[parents.length - 1];
			const index = parent.children.indexOf(node);

			// Create wrapper div that enables horizontal scroll
			const wrapper = {
				type: 'element',
				tagName: 'div',
				properties: { className: ['table-wrapper'] },
				children: [node],
			};

			// Replace table with wrapper in parent
			parent.children[index] = wrapper;
		});
	};
}
