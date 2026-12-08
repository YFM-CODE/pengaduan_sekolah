/**
 * Native Motion Engine (60 FPS GPU-Accelerated Scroll Reveal, Mouse Spotlight, Counter, & Scroll Nav)
 * resources/js/core/MotionEngine.js
 */

export class MotionEngine {
    static attach(root) {
        if (!root) {
            return () => {};
        }

        const cleanups = [];
        const prefersReducedMotion = typeof window !== 'undefined'
            && window.matchMedia
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // 1. Scroll-Triggered Reveal & Counter ([data-animate], [data-counter])
        const animatedNodes = root.querySelectorAll('[data-animate], [data-counter]');
        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            animatedNodes.forEach((node) => {
                node.classList.add('is-visible');
                if (node.hasAttribute('data-counter')) {
                    const target = Number(node.getAttribute('data-counter') || 0);
                    const suffix = node.getAttribute('data-suffix') || '';
                    node.textContent = `${target}${suffix}`;
                }
            });
        } else if (animatedNodes.length > 0) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }
                    const el = entry.target;
                    el.classList.add('is-visible');

                    if (el.hasAttribute('data-counter') && !el.dataset.counted) {
                        el.dataset.counted = 'true';
                        this.animateCounter(el);
                    }
                    observer.unobserve(el);
                });
            }, {
                threshold: 0.12,
                rootMargin: '0px 0px -24px 0px',
            });

            animatedNodes.forEach((node) => observer.observe(node));
            cleanups.push(() => observer.disconnect());
        }

        // 2. Mouse-Tracking Radial Spotlight ([data-spotlight])
        if (!prefersReducedMotion) {
            const spotlightCards = root.querySelectorAll('[data-spotlight]');
            spotlightCards.forEach((card) => {
                const onMove = (event) => {
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
                    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
                };
                card.addEventListener('mousemove', onMove, { passive: true });
                cleanups.push(() => card.removeEventListener('mousemove', onMove));
            });
        }

        // 3. Scroll-Reactive Navbar ([data-scroll-nav])
        const scrollNavs = root.querySelectorAll('[data-scroll-nav]');
        if (scrollNavs.length > 0) {
            const onScroll = () => {
                const scrolled = window.scrollY > 12;
                scrollNavs.forEach((nav) => {
                    nav.classList.toggle('is-scrolled', scrolled);
                });
            };
            onScroll();
            window.addEventListener('scroll', onScroll, { passive: true });
            cleanups.push(() => window.removeEventListener('scroll', onScroll));
        }

        return () => {
            cleanups.forEach((fn) => fn());
        };
    }

    static animateCounter(el) {
        const target = Number(el.getAttribute('data-counter') || 0);
        const suffix = el.getAttribute('data-suffix') || '';

        if (target === 0) {
            el.textContent = `0${suffix}`;
            return;
        }

        const duration = 900;
        const startTime = performance.now();

        const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            el.textContent = `${current}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = `${target}${suffix}`;
            }
        };

        requestAnimationFrame(step);
    }
}
