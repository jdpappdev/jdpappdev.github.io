(() => {
  const mounts = document.querySelectorAll('[data-lottie]');
  if (!mounts.length || !('IntersectionObserver' in window)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let player;

  function loadPlayer() {
    player ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js';
      script.fetchPriority = 'low';
      script.onload = () => window.lottie ? resolve(window.lottie) : reject();
      script.onerror = reject;
      document.head.append(script);
    });
    return player;
  }

  mounts.forEach((mount) => {
    const fallback = mount.parentElement.querySelector('.contact-jade-fallback');
    let visible = false;
    let loading = false;
    let animation;
    let ready = false;
    let failed = false;

    function fail() {
      failed = true;
      animation?.destroy();
      mount.hidden = true;
    }

    async function syncPlayback() {
      const motionAllowed = !reducedMotion.matches;
      const shouldPlay = motionAllowed && visible && !document.hidden;
      if (ready) {
        if (fallback) fallback.hidden = motionAllowed;
        if (shouldPlay) animation.play();
        else animation.pause();
        return;
      }
      if (!shouldPlay || loading || animation || failed) return;

      loading = true;
      try {
        const lottie = await loadPlayer();
        // Recheck after download, in case the visitor scrolled away.
        if (!visible || document.hidden || reducedMotion.matches) return;
        animation = lottie.loadAnimation({
          container: mount,
          renderer: 'svg',
          loop: true,
          autoplay: false,
          path: mount.dataset.lottie,
        });
        animation.setSubframe(false);
        animation.addEventListener('data_failed', fail);
        animation.addEventListener('DOMLoaded', () => {
          ready = true;
          syncPlayback();
        });
      } catch {
        fail();
      } finally {
        loading = false;
      }
    }

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }).observe(mount.parentElement.matches('.contact-jade-button') ? mount.parentElement : mount);
    reducedMotion.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
  });
})();
