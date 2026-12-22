import { readFile } from 'node:fs/promises';
import { test as base, expect } from '@playwright/test';

const coordination = '/virtual-assistance-project-coordination/';
const routes = [
  '/', '/about/', coordination, '/developer-projects/',
  '/creative-projects/', '/research-content/', '/contact/',
];

const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors = [];
    const origin = new URL(baseURL).origin;
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (new URL(response.url()).origin === origin && response.status() >= 400) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });
    page.on('requestfailed', request => {
      const failure = request.failure()?.errorText;
      if (new URL(request.url()).origin === origin && failure !== 'net::ERR_ABORTED') {
        errors.push(`${failure} ${request.url()}`);
      }
    });
    // Keep functional tests independent of the optional decorative animation CDN.
    await page.route('https://cdnjs.cloudflare.com/**', route => route.abort());
    await use(page);
    expect(errors, 'first-party request failures and uncaught browser errors').toEqual([]);
  },
  activate: async ({ hasTouch }, use) => {
    await use(locator => hasTouch ? locator.tap() : locator.click());
  },
});

async function expectNoPageOverflow(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow, page.url()).toBeLessThanOrEqual(1);
}

test('all seven pages render and fit during scrolling', async ({ page }) => {
  for (const route of routes) {
    await test.step(route, async () => {
      const response = await page.goto(route);
      expect(response?.ok()).toBe(true);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoPageOverflow(page);
      await page.locator('footer').scrollIntoViewIfNeeded();
      await expectNoPageOverflow(page);
      await expect(page.getByRole('link', { name: 'Back to top' })).toBeVisible();
      const contact = page.getByRole('link', { name: 'Contact Jade' });
      if (await contact.count()) {
        const isInBounds = await contact.evaluate(element => {
          const { left, right } = element.getBoundingClientRect();
          return left >= 0 && right <= innerWidth + 1;
        });
        expect(isInBounds, 'footer contact button fits its viewport').toBe(true);
      }
      const brokenImages = await page.locator('img').evaluateAll(images =>
        images.filter(image => image.complete && image.currentSrc && !image.naturalWidth)
          .map(image => image.currentSrc)
      );
      expect(brokenImages).toEqual([]);
    });
  }
});

test('main navigation, work links, CV, and contact button work', async ({ page, activate, viewport }) => {
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  if (viewport.width <= 850) {
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await activate(menu);
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
    await activate(menu);
  }
  await activate(nav.getByRole('link', { name: 'About', exact: true }));
  await expect(page).toHaveURL(/\/about\/$/);
  await activate(page.getByRole('link', { name: 'Explore more of my work' }));
  await expect(page).toHaveURL(/\/#paths$/);
  await activate(page.getByRole('link', { name: 'Explore my work', exact: true }));
  await expect(page.locator('#paths')).toBeInViewport();

  const downloadReady = page.waitForEvent('download');
  await activate(page.getByRole('link', { name: 'Download CV', exact: true }));
  const download = await downloadReady;
  expect(download.suggestedFilename()).toBe('Jade_Polo_CV.pdf');
  expect((await readFile(await download.path())).subarray(0, 5).toString()).toBe('%PDF-');

  await activate(page.getByRole('link', { name: 'Contact Jade' }));
  await expect(page).toHaveURL(/\/contact\/$/);
});

test('tracker views, status, editing and persistence work', async ({ page, activate, viewport }) => {
  await page.goto('/');
  await activate(page.getByRole('link', { name: 'Try the scheduling tracker' }));
  await expect(page).toHaveURL(coordination + '#practice-sample');
  const table = page.getByRole('table', { name: 'Practice tasks' });
  const region = page.getByRole('region', { name: 'Practice task tracker' });
  const row = table.getByRole('row').filter({ hasText: 'Book project check-in' });
  const nextAction = text => row.getByText(text, { exact: true }).filter({ visible: true });
  const overflow = () => region.evaluate(element => element.scrollWidth - element.clientWidth);
  const fullTable = page.getByRole('button', { name: 'Show full table' });
  await expect(row.getByText('Awaiting reply', { exact: true })).toBeVisible();
  await expect(nextAction('Follow up with the project lead to confirm one of the proposed meeting times.')).toBeVisible();

  if (viewport.width <= 700) {
    await expect(table.getByRole('columnheader')).toHaveText(['Task', 'Status', 'Next action']);
    expect(await overflow()).toBeLessThanOrEqual(1);
    await activate(fullTable);
    await expect(table.getByRole('columnheader')).toHaveCount(7);
    expect(await overflow()).toBeGreaterThan(0);
    await expectNoPageOverflow(page);
    await activate(page.getByRole('button', { name: 'Show compact table' }));
    await expect(table.getByRole('columnheader')).toHaveText(['Task', 'Status', 'Next action']);
    expect(await overflow()).toBeLessThanOrEqual(1);
  } else {
    await expect(fullTable).toBeHidden();
    await expect(table.getByRole('columnheader')).toHaveCount(7);
  }

  const attention = page.getByRole('button', { name: /Needs attention/ });
  const all = page.getByRole('button', { name: /All tasks/ });
  const rows = table.locator('tbody tr');
  const initialCount = await rows.count();
  await activate(attention);
  await expect(attention).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => rows.count()).toBeLessThan(initialCount);
  await expect(row).toBeVisible();

  const edit = row.getByRole('button', { name: 'Edit Book project check-in' });
  await activate(edit);
  const dialog = page.getByRole('dialog', { name: 'Edit task' });
  await expect(dialog.getByLabel('Owner')).toHaveValue('Coordinator');
  const updatedAction = 'Confirm the check-in time with the project lead.';
  await dialog.getByLabel('Next action').fill(updatedAction);
  await activate(dialog.getByRole('button', { name: 'Save task' }));
  await expect(dialog).toBeHidden();
  await expect(edit).toBeFocused();
  await expect(nextAction(updatedAction)).toBeVisible();
  await activate(all);
  await expect(rows).toHaveCount(initialCount);
  await page.reload();
  await expect(nextAction(updatedAction)).toBeVisible();

  await activate(page.getByRole('button', { name: 'Add task' }));
  const add = page.getByRole('dialog', { name: 'Add task' });
  await add.getByLabel('Task name').fill('Review the handoff');
  await add.getByLabel('Owner').fill('Test coordinator');
  await add.getByLabel('Follow-up date').fill('2030-04-04');
  await add.getByLabel('Deadline').fill('2030-04-05');
  await add.getByLabel('Next action').fill('Check the notes for open decisions.');
  await activate(add.getByRole('button', { name: 'Save task' }));
  await expect(add).toBeHidden();
  await expect(rows).toHaveCount(initialCount + 1);
  await activate(page.getByRole('button', { name: 'Edit Review the handoff' }));
  page.once('dialog', confirmation => confirmation.accept());
  await activate(dialog.getByRole('button', { name: 'Delete task' }));
  await expect(dialog).toBeHidden();
  await expect(rows).toHaveCount(initialCount);
});

test('developer project briefs play recordings above their preview links', async ({ page, activate }) => {
  const recordings = [
    { id: 'avelin-row', name: 'Avelin Row' },
    { id: 'mara-velasco', name: 'Mara Velasco' },
  ];
  const mediaRequests = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname.endsWith('.mp4')) mediaRequests.push(request.url());
  });
  await page.goto('/developer-projects/');
  await expect(page.getByRole('link', { name: 'Watch recording' })).toHaveCount(0);
  expect(mediaRequests, 'recordings should wait until the viewer starts playback').toEqual([]);

  const brief = page.getByRole('dialog', { name: 'Project brief' });
  for (const { id, name } of recordings) {
    const trigger = page.locator(`[data-project-brief="${id}"]`);
    await activate(trigger);
    await expect(brief.getByRole('heading', { name })).toBeVisible();
    const video = brief.locator('video');
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute('preload', 'none');
    await expect(video).toHaveAttribute('poster', '/assets/showcase/' + id + '-poster.webp');
    await expect(video).toHaveAttribute('aria-label', `${name} walkthrough`);
    await expect(video).toHaveAttribute('src', new RegExp(`/${id}\\.mp4\\?`));
    const preview = brief.getByRole('link', { name: 'Live preview' });
    await expect(preview).toHaveAttribute('href', `https://${id}.vercel.app/`);
    const playerBox = await video.boundingBox();
    const previewBox = await preview.boundingBox();
    expect(playerBox.y + playerBox.height).toBeLessThan(previewBox.y);
    const didRequestRecording = () => mediaRequests.some(url => new URL(url).pathname.endsWith('/' + id + '.mp4'));
    expect(didRequestRecording(), 'opening a brief should only load its poster').toBe(false);
    await video.evaluate(player => { player.muted = true; });
    await video.evaluate(player => player.play());
    await expect.poll(() => video.evaluate(player => player.videoWidth)).toBeGreaterThan(0);
    expect(didRequestRecording(), 'playing the recording should request the video').toBe(true);
    await expect.poll(() => video.evaluate(player => player.currentTime)).toBeGreaterThan(0);
    await activate(brief.locator('summary'));
    await expect(brief.locator('details[open]')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(brief).toBeHidden();
    const closedVideo = page.locator('.project-brief__recording');
    await expect(closedVideo).not.toHaveAttribute('src');
    expect(await closedVideo.evaluate(player => player.paused)).toBe(true);
    await expect(trigger).toBeFocused();
  }
});

test('direct project links survive browser history and provide social preview metadata', async ({ page, activate }) => {
  await page.goto('/developer-projects/');
  const trigger = page.locator('[data-project-brief="avelin-row"]');
  const route = await trigger.getAttribute('href');
  await activate(trigger);
  await expect(page).toHaveURL(route);
  const dialog = page.getByRole('dialog', { name: 'Project brief' });
  await expect(dialog.getByRole('heading', { name: 'Avelin Row' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/developer-projects/');
  await expect(dialog).toBeHidden();
  await page.goForward();
  await expect(page).toHaveURL(route);
  await expect(dialog.getByRole('heading', { name: 'Avelin Row' })).toBeVisible();
  await page.reload();
  const title = page.getByRole('heading', { name: 'Avelin Row', level: 1 });
  await expect(title).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await expectNoPageOverflow(page);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Avelin Row');
  const preview = page.locator('meta[property="og:image"]');
  const image = new URL(await preview.getAttribute('content'));
  expect(image.origin).toBe('https://jdpappdev.github.io');
  const asset = await page.request.get(image.pathname);
  expect(asset.ok()).toBe(true);
  expect(asset.headers()['content-type']).toContain('image/jpeg');
  await activate(page.getByRole('link', { name: 'All developer projects' }));
  await expect(page).toHaveURL('/developer-projects/');

  await page.goto('/creative-projects/briefs/the-lighthouse/');
  await expect(page.getByRole('heading', { name: 'The Lighthouse', level: 1 })).toBeVisible();
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'The Lighthouse');
  await expect(page.locator('main .detail-visual')).toHaveCount(0);
  await expectNoPageOverflow(page);
});

test('Tantiya case study plays its walkthrough and provides the sample files', async ({ page, activate }) => {
  await page.goto('/developer-projects/tantiya/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expectNoPageOverflow(page);
  await activate(page.getByRole('link', { name: 'Watch video' }));
  await expect(page).toHaveURL(/#walkthrough$/);
  const video = page.locator('#walkthrough video');
  await expect(video).toBeInViewport();
  const captions = video.locator('track[kind="captions"]');
  await expect(captions).toHaveAttribute('srclang', 'en');
  const captionFile = await page.request.get(await captions.getAttribute('src'));
  expect(captionFile.ok()).toBe(true);
  expect(await captionFile.text()).toMatch(/^WEBVTT/);

  await video.evaluate(player => {
    player.muted = true;
    return player.play();
  });
  await expect.poll(() => video.evaluate(player => player.currentTime)).toBeGreaterThan(0);
  await video.evaluate(player => player.pause());

  const quoteLink = page.getByRole('link', { name: 'Open quote PDF' });
  const quote = await page.request.get(await quoteLink.getAttribute('href'));
  expect(quote.ok()).toBe(true);
  expect((await quote.body()).subarray(0, 5).toString()).toBe('%PDF-');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    activate(page.getByRole('link', { name: 'Download sample project' })),
  ]);
  expect(download.suggestedFilename()).toBe('sample-room-renovation.json');
  const sample = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(sample.format).toBe('tantiya-works');
  expect(sample.projects[0].revisions).toHaveLength(2);
  await expectNoPageOverflow(page);
});

test('research brief opens with device input and its comparison and sources fit', async ({ page, activate, hasTouch }) => {
  await page.goto('/research-content/');
  const brief = page.locator('.research-brief');
  const toggle = brief.locator('summary');
  await expect(toggle).toHaveText('Read the research brief');
  const comparison = brief.getByRole('table', { name: 'What the documentation shows' });
  await expect(comparison).toBeHidden();

  if (hasTouch) await activate(toggle);
  else await toggle.press('Enter');

  await expect(comparison).toBeInViewport();
  await expect(comparison.locator('tbody tr')).toHaveCount(3);
  const table = await comparison.boundingBox();
  expect(table.x).toBeGreaterThanOrEqual(0);
  expect(table.x + table.width).toBeLessThanOrEqual((await page.evaluate(() => innerWidth)) + 1);
  await expectNoPageOverflow(page);

  await expect(brief.locator('.research-brief__sources a[href^="https://"]')).toHaveCount(8);
  await activate(comparison.getByRole('link', { name: 'Trello sources' }));
  await expect(page).toHaveURL(/#research-trello-sources$/);
  await expect(brief.locator('#research-trello-sources')).toBeInViewport();

  if (hasTouch) await activate(toggle);
  else await toggle.press('Space');
  await expect(comparison).toBeHidden();
});

test('creative comparison responds to device input and divider drags', async ({ page, context, hasTouch }) => {
  await page.goto('/creative-projects/');
  const comparison = page.locator('.image-study-compare').first();
  const range = comparison.getByRole('slider');
  await comparison.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const grip = comparison.locator('.image-study-grip');
  await grip.scrollIntoViewIfNeeded();
  await expect(grip).toBeInViewport();
  const area = await comparison.boundingBox();
  const handle = await grip.boundingBox();
  const x = Math.round(handle.x + handle.width / 2);
  const y = Math.round(handle.y + handle.height / 2);
  const hit = await grip.evaluate((element, point) =>
    element.contains(document.elementFromPoint(point.x, point.y)), { x, y });
  expect(hit, 'drag begins on the visible handle').toBe(true);
  const startValue = await range.inputValue();
  if (hasTouch) {
    const session = await context.newCDPSession(page);
    const drag = async (from, direction) => {
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: from }] });
      for (const offset of [10, 20, 30, 40]) {
        // Let Chrome process each touch step as a separate input frame.
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: from + direction * offset }] });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await drag(y, 1);
    await expect(range).not.toHaveValue(startValue);
    const dragged = await range.inputValue();
    await drag(Math.round(area.y + area.height * 0.25), -1);
    await expect(range).toHaveValue(dragged);
    await session.detach();
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 40, { steps: 4 });
    await page.mouse.up();
  }
  await expect(range).not.toHaveValue(startValue);
  if (!hasTouch) {
    const dragged = await range.inputValue();
    await range.press('ArrowRight');
    await expect(range).not.toHaveValue(dragged);
  }
});

test('Creative features The Lighthouse before the series and opens its brief', async ({ page, activate }) => {
  await page.goto('/creative-projects/');
  const featured = page.locator('.creative-feature');
  await expect(featured.getByRole('heading', { name: 'The Lighthouse' })).toBeVisible();
  const watch = featured.getByRole('link', { name: 'Watch the film' });
  await expect(watch).toHaveAttribute('href', 'https://www.youtube.com/watch?v=Sfsyqtg5oBE');
  await expect(watch).toHaveText('Watch the film');
  await expect(watch).toBeInViewport({ ratio: 1 });
  const series = page.getByRole('region', { name: 'Short-form series' });
  await expect(series.getByRole('article')).toHaveCount(3);
  await expect(series.getByRole('link', { name: 'Watch short' })).toHaveText(['Watch short', 'Watch short', 'Watch short']);
  await expect(series.getByRole('heading', { name: 'The Lighthouse' })).toHaveCount(0);

  const details = featured.getByRole('link', { name: 'Project details' });
  await activate(details);
  await expect(page).toHaveURL('/creative-projects/briefs/the-lighthouse/');
  const brief = page.getByRole('dialog', { name: 'Project brief' });
  await expect(brief.getByRole('heading', { name: 'The Lighthouse' })).toBeVisible();
  await expect(brief.locator('.detail-visual')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/creative-projects/');
  await expect(details).toBeFocused();
});

test('creative comparison prompts open, copy reusable styles, and return focus on close', async ({ page, context, activate }) => {
  let copiedText;
  await context.exposeBinding('captureStylePrompt', (_, text) => { copiedText = text; });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: window.captureStylePrompt },
    });
  });
  await page.goto('/creative-projects/');
  const styles = {
    'london-bus': 'Japanese minimalist manga editorial',
    annecy: 'European storybook printmaking',
    'porto-tram': 'Refined paper sculpture',
    fuji: 'palette-knife impasto',
    'striped-tabby': 'Minimalist flat-vector fashion editorial',
    camper: 'warm travel watercolor',
  };
  const prompt = page.locator('[data-prompt-dialog]');
  for (const [study, style] of Object.entries(styles)) {
    const promptTrigger = page.locator('[data-study="' + study + '"]');
    await promptTrigger.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await activate(promptTrigger);
    await expect(prompt).toBeVisible();
    const content = prompt.locator('[data-prompt-text]');
    await expect(content).toContainText('from the attached source image at its original aspect ratio');
    await expect(content).toContainText(style);
    await expect(content).not.toContainText(/\b(?:London|Big Ben|Annecy|Porto|Fuji|tabby|camper van|double-decker|weathered roof|Image [12]|3:4)\b/i);
    copiedText = undefined;
    await activate(prompt.getByRole('button', { name: 'Copy prompt' }));
    await expect.poll(() => copiedText).toBe(await content.textContent());
    const body = prompt.getByRole('region', { name: 'Prompt details' });
    await expect(body).toHaveAttribute('tabindex', '0');
    const scrolls = await body.evaluate(element => element.scrollHeight > element.clientHeight);
    if (scrolls) {
      await body.press('End');
      await expect.poll(() => body.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    }
    await activate(prompt.getByRole('button', { name: 'Close prompt details' }));
    await expect(prompt).toBeHidden();
    await expect(promptTrigger).toBeFocused();
  }
});

test('contact form prepares a Gmail draft and hands off to the email app', async ({ page, context, activate }) => {
  let draftUrl;
  let copiedText;
  await context.exposeBinding('captureDraft', (_, url) => { draftUrl = url; });
  await context.exposeBinding('captureCopy', (_, text) => { copiedText = text; });
  await page.addInitScript(() => {
    window.open = () => window.blockGmailDraft ? null : { location: { replace: window.captureDraft } };
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text) => window.denyDraftCopy
          ? Promise.reject(new DOMException('Clipboard is unavailable', 'NotAllowedError'))
          : window.captureCopy(text),
      },
    });
  });
  await page.goto('/contact/');
  const form = page.locator('#contact-form');
  await form.locator('[name="name"]').fill('Portfolio browser test');
  await form.locator('[name="email"]').fill('check@example.com');
  await form.locator('[name="message"]').fill('Draft created in an isolated browser test.');
  await activate(form.locator('[value="gmail"]'));
  await expect.poll(() => draftUrl).toBeTruthy();
  const draft = new URL(draftUrl);
  expect(draft.origin).toBe('https://mail.google.com');
  expect(draft.searchParams.get('to')).toBe(await form.getAttribute('data-recipient'));
  expect(draft.searchParams.get('body')).toContain('Draft created in an isolated browser test.');

  // Capture the proposed external navigation without opening an OS mail app.
  const session = await context.newCDPSession(page);
  await session.send('Page.enable');
  const emailTarget = new Promise(resolve => {
    session.on('Page.frameRequestedNavigation', ({ url }) => {
      if (url.startsWith('mailto:')) resolve(new URL(url));
    });
  });
  await activate(form.locator('[value="app"]'));
  await expect(page.locator('#contact-form-status')).toContainText('Review it and press Send there.');
  const email = await emailTarget;
  expect(email.pathname).toBe(draft.searchParams.get('to'));
  expect(email.searchParams.get('body')).toBe(draft.searchParams.get('body'));
  await session.detach();

  await page.evaluate(() => { window.blockGmailDraft = true; });
  await activate(form.getByRole('button', { name: 'Open in Gmail' }));
  const status = form.getByRole('status');
  await expect(status).toContainText('Gmail could not open in a new tab');
  const copy = form.getByRole('button', { name: 'Copy email draft' });
  await activate(copy);
  await expect(status).toContainText('Draft copied.');
  expect(copiedText).toContain('To: ' + draft.searchParams.get('to'));
  expect(copiedText).toContain(draft.searchParams.get('body'));

  await page.evaluate(() => { window.denyDraftCopy = true; });
  await activate(copy);
  const draftField = form.getByRole('textbox', { name: 'Email draft' });
  await expect(draftField).toBeFocused();
  await expect(draftField).toHaveValue(copiedText);
  await form.locator('[name="message"]').fill('Revised message.');
  await expect(draftField).toBeHidden();
  await expectNoPageOverflow(page);
});
