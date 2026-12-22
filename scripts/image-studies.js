(() => {
  const dialog = document.querySelector('[data-prompt-dialog]');
  const title = dialog?.querySelector('[data-prompt-title]');
  const summary = dialog?.querySelector('[data-prompt-summary]');
  const promptText = dialog?.querySelector('[data-prompt-text]');
  const copyButton = dialog?.querySelector('[data-prompt-copy]');
  if (!dialog || !title || !summary || !promptText || !copyButton) return;

  const prompts = {
    'london-bus': {
      title: 'Red Bus Beneath Big Ben',
      summary: 'A London stock photo restyled as a Japanese manga editorial illustration with bold ink work and generous negative space.',
      text: `Create one standalone illustration from the attached source image at its original aspect ratio. Preserve the perspective, recognizable forms, and their relative positions. Simplify incidental detail; add no unsupported objects or people.

STYLE: Japanese minimalist manga editorial. Draw with expressive black ink, bold contours, varied line weight, directional brush strokes, a few dry-brush marks, and restrained halftone. Keep the subject bold and recognizable within a quiet, asymmetric composition with generous clean margins and negative space. Use near-white paper, black ink, and one or two accent colors sampled from the photo. Keep textures subtle and the overall image uncluttered.

OUTPUT: One complete illustration only. No photo panel, comparison, split, collage, added text, Japanese characters, speech bubbles, labels, border, logo, watermark, or unrelated elements.`
    },
    'annecy': {
      title: 'Annecy Canal by the Lake',
      summary: 'Annecy’s canal, old town, lake, and alpine backdrop rendered in a richly textured vintage engraved illustration.',
      text: `Create one standalone illustration from the attached source image at its original aspect ratio. Preserve the composition, original lighting, and any visible weather. Keep recognizable subjects and details in their source positions. Omit illegible signage and add no elements absent from the source.

STYLE: 1950s–1960s European storybook printmaking. Fully redraw the scene with bold black-ink contours, fine parallel hatching and cross-hatching, carved woodcut-like marks, and subtle hand-printed grain. Use a vivid retro palette—teal-cyan, vermilion, orange, golden ochre, cream, sun-yellow, olive, and emerald—adapted to the source lighting. Apply the style consistently across the entire scene.

OUTPUT: One polished, continuous illustration only. No original-photo panel, comparison, split, collage, divider, border, added text, labels, logo, watermark, or unrelated details.`
    },
    'porto-tram': {
      title: 'Porto Tram 22',
      summary: 'A Porto street photograph transformed into a dimensional paper-cut scene with stacked layers and softly cast shadows.',
      text: `Create one standalone artwork from the attached source image at its original aspect ratio. Use it to guide the subject, setting, perspective, proportions, and color atmosphere. Preserve the subject and recognizable details. Simplify only incidental clutter.

STYLE: Refined paper sculpture combining layered cut-paper forms, a dimensional papercraft diorama, and architectural relief. Build the whole scene from precise overlapping paper layers with sculpted edges, subtle cast shadows, delicate translucency, and believable paper texture. Let the paper forms create the scene; do not place a decorative frame over an unchanged photo. Keep the lighting soft and natural, with restrained photo-inspired color. Aim for a spacious, elegant contemporary art-poster composition with architectural editorial sensibility. Avoid glossy CGI, plastic surfaces, childish craft textures, and effects that compete with the main subject.

OUTPUT: One cohesive, continuous artwork only. No original-photo panel, comparison, split, diptych, collage, border, divider, caption, added text, logo, or watermark.`
    },
    'fuji': {
      title: 'Fuji in Bloom',
      summary: 'A spring travel photograph translated into a raised-paint treatment while retaining the pagoda, blossoms, and Mount Fuji.',
      text: `Create one standalone painting from the attached source image at its original aspect ratio. Preserve its subject identity, pose, proportions, perspective, important objects, architecture, landscape contours, and essential details. Simplify only incidental background clutter. Add nothing absent from the source.

STYLE: Premium handmade oil painting with thick, tactile palette-knife impasto and sculptural relief. Form organically connected raised ridges and fractured paint shapes with softly lit edges and recessed shadows. Let marks follow the subject’s form and the scene’s structure—such as fur, fabric, architecture, terrain, clouds, or water. Avoid random cracks, flat filters, and crack overlays. Preserve fine facial and other defining details with smoother localized paint. Keep foreground texture defined and distant texture softer. Use soft matte lighting, restrained contrast, and an atmospheric mood.

COLOR: Derive a distinct palette from the source image. Use at least three related tonal values for highlights, midtones, and shadows; keep any contrasting temperature accents subtle. Do not reuse a fixed palette across images.

OUTPUT: One complete, edge-to-edge artwork only. No original-photo panel, comparison, split, diptych, collage, frame, border, added text, label, logo, or watermark. Retain source signage only when it is an integral, legible part of the scene.`
    },
    'striped-tabby': {
      title: 'Striped Tabby on a Weathered Roof',
      summary: 'A rooftop tabby translated into a minimalist flat-vector editorial illustration with clean outlines and photo-inspired color blocking.',
      text: `Create one standalone illustration from the attached source image at its original aspect ratio. Preserve the subject’s defining colors, markings, pose, proportions, and recognizable silhouette. Keep the essential setting, simplifying incidental detail.

STYLE: Minimalist flat-vector fashion editorial. Use clean flowing shapes, ultra-fine consistent outlines, crisp color blocks, and restrained one- or two-tone shadows. Keep the result polished and graphic. No gradients, realistic textures, or painterly effects.

COLOR AND COMPOSITION: Choose up to four main colors from the source image: a dominant subject color, one contrasting accent, an optional small detail color, and a separate muted-light solid background. Keep the subject at a similar scale and orientation, with generous negative space where the framing allows. Preserve the details needed to recognize the subject and setting.

OUTPUT: One complete illustration only. No photo panel, comparison, split, collage, text, title, label, logo, watermark, frame, or decorative additions.`
    },
    'camper': {
      title: 'Camper Van',
      summary: 'A camper-van scene reimagined as a unified artwork, using a separate image as the visual-style reference.',
      text: `Create one standalone artwork from the attached source image at its original aspect ratio. Use it to guide the subject, recognizable features, pose, setting, and story. If a separate style reference is provided, use it for its medium, marks, palette, texture, and mood while keeping the subject, objects, and composition of the source image.

Preserve the subject’s identity and defining details. Keep its essential silhouette, proportions, pose, and relationship to the setting; simplify distracting background elements without losing the source’s story. Recompose only when it improves the artwork, keeping a clear focal subject and intentional breathing room.

STYLE: Reinterpret the scene as a polished, cohesive artwork in the style reference’s visual language. If only the source image is attached, use a warm travel watercolor style with transparent washes, soft edges, and subtle paper grain. Apply the chosen style’s line quality, shapes, texture, color relationships, and level of detail consistently across the canvas. Integrate distinctive treatments—such as paper layers, painted fields, or rough edges—into the scene itself.

OUTPUT: One finished image filling the canvas. No original-photo panel, comparison, split, diptych, collage, added labels, captions, text, logo, watermark, border, or decorative elements absent from the source.`
    }
  };

  document.querySelectorAll('.image-study-range').forEach((range) => {
    const viewer = range.closest('.image-study-compare');
    const divider = viewer?.querySelector('.image-study-divider');
    if (!divider) return;
    const result = viewer.querySelector('.image-study-result');
    const card = viewer.closest('.image-study-card');
    function updateCaptionBackdrop() {
      if (result.naturalWidth) card?.style.setProperty('--result-image', `url("${result.currentSrc}")`);
    }
    result?.addEventListener('load', updateCaptionBackdrop);
    if (result?.complete) updateCaptionBackdrop();
    const update = () => {
      const split = Number(range.value);
      viewer.style.setProperty('--split', `${split}%`);
      range.setAttribute('aria-valuetext', `${split}% original photo above; ${100 - split}% prompt result below.`);
    };
    let pointerOffset = 0;
    let latestPointerY = 0;
    let dragFrame = 0;
    function renderDrag() {
      dragFrame = 0;
      const bounds = viewer.getBoundingClientRect();
      const pointerPercent = ((latestPointerY - bounds.top - pointerOffset) / bounds.height) * 100;
      const minimum = Number(range.min || 0);
      const maximum = Number(range.max || 100);
      const split = Math.max(minimum, Math.min(maximum, pointerPercent));
      range.value = String(Math.round(split * 10) / 10);
      update();
    }
    let activePointer = null;
    divider.addEventListener('pointerdown', (event) => {
      if (activePointer !== null || !event.isPrimary || event.button !== 0) return;
      const bounds = viewer.getBoundingClientRect();
      pointerOffset = event.clientY - bounds.top - bounds.height * Number(range.value) / 100;
      activePointer = event.pointerId;
      if (event.pointerType === 'mouse') range.focus({ preventScroll: true });
      divider.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    divider.addEventListener('pointermove', (event) => {
      if (activePointer !== event.pointerId) return;
      latestPointerY = event.clientY;
      if (!dragFrame) dragFrame = requestAnimationFrame(renderDrag);
    });
    const stopDragging = (event) => {
      if (activePointer !== event.pointerId) return;
      if (dragFrame) {
        cancelAnimationFrame(dragFrame);
        renderDrag();
      }
      activePointer = null;
      if (divider.hasPointerCapture(event.pointerId)) divider.releasePointerCapture(event.pointerId);
    };
    divider.addEventListener('pointerup', stopDragging);
    divider.addEventListener('pointercancel', stopDragging);
    divider.addEventListener('lostpointercapture', stopDragging);
    range.addEventListener('input', update);
    update();
  });

  let lastTrigger = null;
  document.querySelectorAll('[data-study]').forEach((button) => {
    button.addEventListener('click', () => {
      const study = prompts[button.dataset.study];
      if (!study) return;
      lastTrigger = button;
      title.textContent = study.title;
      summary.textContent = study.summary;
      promptText.textContent = study.text;
      copyButton.textContent = 'Copy prompt';
      dialog.showModal();
      dialog.querySelector('.prompt-study-body').scrollTop = 0;
    });
  });

  dialog.querySelector('[data-prompt-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => lastTrigger?.focus());

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(promptText.textContent);
      copyButton.textContent = 'Copied';
      window.setTimeout(() => { copyButton.textContent = 'Copy prompt'; }, 1600);
    } catch {
      copyButton.textContent = 'Select prompt to copy';
    }
  });
})();
