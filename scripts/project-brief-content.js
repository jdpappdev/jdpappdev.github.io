(() => {
  const { escapeHTML, safeURL } = globalThis.ProjectBriefSafety;

  function renderBrief(project, { isDeveloper, expanded = false }) {
    const imageUrl = safeURL(project.image);
    const image = isDeveloper || project.hideImage
      ? ''
      : imageUrl
        ? `<figure class="detail-visual"><img src="${imageUrl}" alt="${escapeHTML(project.alt)}" loading="lazy"><figcaption>${escapeHTML(project.caption)}</figcaption></figure>`
        : '<div class="image-placeholder"><span>Project overview</span></div>';
    const secondaryUrl = project.repo || project.extra;
    const safeSecondaryUrl = safeURL(secondaryUrl);
    const secondaryLink = safeSecondaryUrl
      ? `<a class="button secondary" target="_blank" rel="noreferrer" href="${safeSecondaryUrl}">${project.repo ? 'View source code' : escapeHTML(project.extraLabel)}</a>`
      : '';
    const primaryUrl = safeURL(project.link);
    const primaryLink = primaryUrl
      ? `<a class="button primary" target="_blank" rel="noreferrer" href="${primaryUrl}">${escapeHTML(project.label)}</a>`
      : '';
    const recordingUrl = isDeveloper ? safeURL(project.recording) : '';
    const recordingPoster = recordingUrl ? safeURL(project.recordingPoster) : '';
    const poster = recordingPoster ? ` poster="${recordingPoster}"` : '';
    const recording = recordingUrl
      ? `<video class="project-brief__recording" src="${recordingUrl}" controls playsinline preload="none"${poster} aria-label="${escapeHTML(project.title)} walkthrough"></video>`
      : '';
    const qrImageUrl = safeURL(project.qrImage);
    const qrCode = qrImageUrl
      ? `<figure class="project-brief__qr"><img src="${qrImageUrl}" width="148" height="148" alt="QR code for ${escapeHTML(project.title)}"><figcaption>Scan to open on your phone</figcaption></figure>`
      : '';
    const layout = qrCode
      ? ' detail-grid--with-qr'
      : project.hideImage ? ' detail-grid--single' : '';
    const hero = `<section class="detail-hero"><div class="wrap detail-grid${layout}"><div><p class="eyebrow">${escapeHTML(project.type)}</p><h1>${escapeHTML(project.title)}</h1><p class="lede"><strong>${escapeHTML(project.subtitle)}</strong></p><p>${escapeHTML(project.description)}</p>${recording}<div class="button-row">${primaryLink}${secondaryLink}</div></div>${image}${qrCode}</div></section>`;

    const steps = (Array.isArray(project.process) ? project.process : []).map((step) => `<li>${escapeHTML(step)}</li>`).join('');
    const details = `<section class="section rule-top"><div class="wrap"><div class="content-grid"><div><h3>My role</h3><p>${escapeHTML(project.role)}</p><h3 style="margin-top:30px">Process</h3><ul class="list-clean">${steps}</ul></div><aside><div class="callout"><p class="eyebrow">Tools used</p><p>${escapeHTML(project.tools)}</p></div><div class="callout warning" style="margin-top:16px"><p class="eyebrow">Current status</p><p><strong>${escapeHTML(project.status)}</strong></p>${project.limitation ? `<p>${escapeHTML(project.limitation)}</p>` : ''}</div></aside></div></div></section>`;
    return `${hero}<details class="project-brief__details"${expanded ? ' open' : ''}><summary>Project details</summary>${details}</details>`;
  }

  globalThis.renderProjectBrief = renderBrief;
})();
