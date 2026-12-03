/**
 * Table scroll UX: gradient masks on edges.
 * Toggles can-scroll-left / can-scroll-right on .table-mask.
 */

function updateScrollIndicators(el) {
	const { scrollLeft, scrollWidth, clientWidth } = el;
	const threshold = 1;
	const canRight = scrollLeft < scrollWidth - clientWidth - threshold;
	const canLeft = scrollLeft > threshold;
	el.classList.toggle('can-scroll-right', canRight);
	el.classList.toggle('can-scroll-left', canLeft);
}

function initScrollIndicators() {
	document.querySelectorAll('.table-mask').forEach((mask) => {
		const scrollEl = mask.querySelector('.table-scroll');
		if (!scrollEl) return;

		updateScrollIndicators(mask);
		scrollEl.addEventListener('scroll', () => updateScrollIndicators(mask), { passive: true });
	});
}

// Init after layout is painted
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initScrollIndicators);
} else {
	initScrollIndicators();
}
