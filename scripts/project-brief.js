(() => {
  const projectTriggers = document.querySelectorAll(
    'a[data-project-brief], a[data-creative-brief]'
  );
  if (!projectTriggers.length) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'project-brief';
  dialog.setAttribute('aria-labelledby', 'project-brief-label');
  dialog.innerHTML = `
    <div class="project-brief__shell">
      <header class="project-brief__header">
        <p class="project-brief__eyebrow" id="project-brief-label">Project brief</p>
        <button class="project-brief__close" type="button" aria-label="Close project brief">×</button>
      </header>
      <div class="project-brief__body"></div>
    </div>`;
  document.body.append(dialog);

  const body = dialog.querySelector('.project-brief__body');
  const closeButton = dialog.querySelector('.project-brief__close');
  let lastTrigger = null;

  function openBrief(trigger) {
    const isDeveloper = Boolean(trigger.dataset.projectBrief);
    const project = isDeveloper ? window.developerBriefs?.[trigger.dataset.projectBrief] : window.creativeBriefs?.[trigger.dataset.creativeBrief];
    if (!project) return false;
    lastTrigger = trigger;
    dialog.classList.toggle('project-brief--developer', isDeveloper);
    body.innerHTML = window.renderProjectBrief(project, { isDeveloper });
    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
    return true;
  }

  projectTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!openBrief(trigger)) return;
      event.preventDefault();
      history.pushState(null, '', trigger.href);
    });
  });

  window.addEventListener('popstate', () => {
    const trigger = [...projectTriggers].find((link) => link.pathname === window.location.pathname);
    if (trigger) openBrief(trigger);
    else if (dialog.open) dialog.close();
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    const player = body.querySelector('video');
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    if (lastTrigger?.pathname === window.location.pathname) history.back();
    lastTrigger?.focus({ preventScroll: true });
  });
})();
