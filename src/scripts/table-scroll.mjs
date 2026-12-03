/**
 * Table scroll UX enhancements:
 * 1. Gradient masks on edges (can-scroll-left / can-scroll-right classes)
 * 2. Horizontal scroll via mouse wheel on desktop (fine pointer only)
 */

// --- Part A: Gradient mask toggling ---
function updateScrollIndicators(el) {
	const { scrollLeft, scrollWidth, clientWidth } = el;
	const threshold = 1;
	const canRight = scrollLeft < scrollWidth - clientWidth - threshold;
	const canLeft = scrollLeft > threshold;
	el.classList.toggle('can-scroll-right', canRight);
	el.classList.toggle('can-scroll-left', canLeft);
}

function initScrollIndicators() {
	document.querySelectorAll('.table-scroll').forEach((el) => {
		updateScrollIndicators(el);
		el.addEventListener('scroll', () => updateScrollIndicators(el), { passive: true });
	});
}

// --- Part B: Horizontal wheel scroll (desktop only) ---
const isDesktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function initWheelScroll() {
	if (!isDesktop) return;

	document.querySelectorAll('.table-scroll').forEach((el) => {
		el.addEventListener(
			'wheel',
			(e) => {
				const { scrollLeft, scrollWidth, clientWidth } = el;
				const threshold = 1;

				// Skip if no horizontal overflow
				if (scrollWidth <= clientWidth + threshold) return;

				// Only handle vertical wheel (deltaY), not horizontal
				if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;

				// Check if we can scroll in the direction
				const canScrollForward = scrollLeft < scrollWidth - clientWidth - threshold;
				const canScrollBackward = scrollLeft > threshold;

				if (e.deltaY > 0 && canScrollForward) {
					// Scrolling forward, can scroll right
					e.preventDefault();
					el.scrollLeft += e.deltaY;
				} else if (e.deltaY < 0 && canScrollBackward) {
					// Scrolling backward, can scroll left
					e.preventDefault();
					el.scrollLeft += e.deltaY;
				}
				// If at edge — don't preventDefault, let page scroll
			},
			{ passive: false }
		);
	});
}

// --- Init ---
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', () => {
		initScrollIndicators();
		initWheelScroll();
	});
} else {
	initScrollIndicators();
	initWheelScroll();
}
