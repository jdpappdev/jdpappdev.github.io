const menuButton = document.querySelector('[data-menu-toggle]');
const menu = document.querySelector('[data-nav]');
function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false');
  menu?.classList.remove('open');
}
menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menu?.classList.toggle('open', !expanded);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) closeMenu();
});
menu?.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
window.matchMedia('(min-width: 851px)').addEventListener('change', closeMenu);

document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const workLink = document.querySelector('.work-explore-link');
if (workLink && 'IntersectionObserver' in window && window.matchMedia('(hover: none)').matches && !reducedMotion.matches) {
  const workLinkObserver = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.65) return;
    workLinkObserver.disconnect();
    if (reducedMotion.matches) return;
    workLink.classList.add('is-pulsing');
    const clearPulse = () => workLink.classList.remove('is-pulsing');
    workLink.addEventListener('animationend', clearPulse, { once: true });
    workLink.addEventListener('animationcancel', clearPulse, { once: true });
  }, { threshold: 0.65 });
  workLinkObserver.observe(workLink);
}
const workHeading = document.querySelector('.work-heading-svg');
if (workHeading?.pauseAnimations && 'IntersectionObserver' in window) {
  let visible = false;
  function syncHeading() {
    if (reducedMotion.matches) workHeading.setCurrentTime(0);
    if (visible && !document.hidden && !reducedMotion.matches) workHeading.unpauseAnimations();
    else workHeading.pauseAnimations();
  }
  syncHeading();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncHeading();
  }).observe(workHeading);
  reducedMotion.addEventListener('change', syncHeading);
  document.addEventListener('visibilitychange', syncHeading);
}
const header = document.querySelector('.site-header');
let headerFrame = 0;
function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 24);
  headerFrame = 0;
}
window.addEventListener('scroll', () => {
  if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader);
}, { passive: true });
updateHeader();



// Mark the current section (including nested case studies) in the shared navigation.
const currentPath = window.location.pathname.endsWith('/') ? window.location.pathname : `${window.location.pathname}/`;
const currentSectionLink = [...document.querySelectorAll('.nav a')]
  .filter((link) => currentPath.startsWith(new URL(link.href, window.location.origin).pathname))
  .sort((a, b) => new URL(b.href, window.location.origin).pathname.length - new URL(a.href, window.location.origin).pathname.length)[0];
currentSectionLink?.setAttribute('aria-current', 'page');
const hireLink = document.querySelector('.header-inner > .nav-hire');
if (hireLink && new URL(hireLink.href, window.location.origin).pathname === currentPath) hireLink.setAttribute('aria-current', 'page');

const experienceCount = document.querySelector('[data-count-up]');
if (experienceCount) {
  const target = Number(experienceCount.dataset.countUp) || 10;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (prefersReducedMotion.matches) {
    experienceCount.textContent = String(target);
  } else {
    experienceCount.textContent = '0';
    let value = 0;
    const timer = window.setInterval(() => {
      value += 1;
      experienceCount.textContent = String(Math.min(value, target));
      if (value >= target) window.clearInterval(timer);
    }, 120);
    prefersReducedMotion.addEventListener('change', () => {
      if (prefersReducedMotion.matches) {
        window.clearInterval(timer);
        experienceCount.textContent = String(target);
      }
    });
  }
}
