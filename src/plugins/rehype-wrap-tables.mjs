/**
 * Wraps every <table> in the article content with nested scrollable divs.
 *
 * Uses recursive walk (not visitParents) because unist-util-visit-parents
 * does not work in Astro rehype context.
 *
 * Structure: <div class="table-scroll">
 *              <div class="table-wrapper">
 *                <table>...</table>
 *              </div>
 *            </div>
 */
export function rehypeWrapTables() {
	return (tree) => {
		walk(tree);
	};

	function walk(node, parent, index) {
		// Found a table — wrap it
		if (node.type === 'element' && node.tagName === 'table' && node.children?.length) {
			const innerWrapper = {
				type: 'element',
				tagName: 'div',
				properties: { className: ['table-wrapper'] },
				children: [node],
			};

			const outerWrapper = {
				type: 'element',
				tagName: 'div',
				properties: { className: ['table-scroll'] },
				children: [innerWrapper],
			};

			// Replace node in parent
			if (parent) {
				parent.children[index] = outerWrapper;
			} else {
				// Table is direct child of tree (root)
				tree.children[index] = outerWrapper;
			}
			// Don't walk inside the replaced node
			return;
		}

		// Recurse into children
		const children = node.children;
		if (children?.length) {
			for (let i = 0; i < children.length; i++) {
				walk(children[i], node, i);
			}
		}
	}
}
