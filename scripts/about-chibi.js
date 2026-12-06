const chibiSequence = document.querySelector('.about-chibi-sequence');

if (chibiSequence) {
  const template = chibiSequence.querySelector('template');
  let frames = [...chibiSequence.querySelectorAll('img')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let visible = false;
  let timer;
  let framesReady;

  function stop() {
    window.clearInterval(timer);
    timer = undefined;
  }

  async function start() {
    if (timer) return;
    if (!framesReady) {
      chibiSequence.append(template.content.cloneNode(true));
      frames = [...chibiSequence.querySelectorAll('img')];
      frames.forEach((frame) => { frame.loading = 'eager'; });
      framesReady = Promise.allSettled(frames.map((frame) => frame.decode()));
    }
    await framesReady;
    if (!visible || document.hidden || reducedMotion.matches || timer) return;
    const loadedFrames = frames.filter((frame) => frame.naturalWidth);
    if (loadedFrames.length < 2 || loadedFrames[0] !== frames[0]) return;
    frames = loadedFrames;
    timer = window.setInterval(() => {
      frames[current].classList.remove('is-active');
      current = (current + 1) % frames.length;
      frames[current].classList.add('is-active');
    }, 1000);
  }

  function sync() {
    if (reducedMotion.matches) {
      stop();
      frames[current].classList.remove('is-active');
      current = 0;
      frames[0].classList.add('is-active');
    } else if (visible && !document.hidden) start();
    else stop();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: .1 }).observe(chibiSequence);
  } else {
    visible = true;
    sync();
  }
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
}
