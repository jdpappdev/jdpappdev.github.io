import { test, expect } from '@playwright/test';

const kib = 1024;
const budgets = {
  '/': 425 * kib,
  '/about/': 325 * kib,
  '/virtual-assistance-project-coordination/': 325 * kib,
  '/developer-projects/': 325 * kib,
  '/developer-projects/tantiya/': 325 * kib,
  '/developer-projects/briefs/avelin-row/': 325 * kib,
  '/creative-projects/': 575 * kib,
  '/research-content/': 325 * kib,
  '/contact/': 325 * kib,
};

for (const [route, maxBytes] of Object.entries(budgets)) {
  test(`mobile first load fits its performance budget on ${route}`, async ({ page, context }) => {
    const session = await context.newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.setCacheDisabled', { cacheDisabled: true });
    await session.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 1_600_000 / 8,
      uploadThroughput: 750_000 / 8,
      connectionType: 'cellular4g',
    });
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    const mediaRequests = [];
    page.on('request', request => {
      if (request.resourceType() === 'media') mediaRequests.push(request.url());
    });
    await page.addInitScript(() => {
      const metrics = { lcp: 0, cls: 0, shifts: [] };
      window.portfolioPerformance = metrics;
      new PerformanceObserver(list => {
        metrics.lcp = list.getEntries().at(-1).startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });

      // CLS uses the highest session of shifts with gaps under one second,
      // up to five seconds per session, and excludes shifts after input.
      let first = 0;
      let last = 0;
      let sessionValue = 0;
      new PerformanceObserver(list => {
        for (const shift of list.getEntries()) {
          if (shift.hadRecentInput) continue;
          metrics.shifts.push({
            at: Math.round(shift.startTime),
            value: Number(shift.value.toFixed(3)),
            targets: shift.sources.map(({ node, previousRect, currentRect }) => ({
              name: node?.nodeName,
              classes: node?.getAttribute?.('class'),
              from: [Math.round(previousRect.x), Math.round(previousRect.y)],
              to: [Math.round(currentRect.x), Math.round(currentRect.y)],
            })),
          });
          if (sessionValue && shift.startTime - last < 1000 && shift.startTime - first < 5000) {
            sessionValue += shift.value;
          } else {
            first = shift.startTime;
            sessionValue = shift.value;
          }
          last = shift.startTime;
          metrics.cls = Math.max(metrics.cls, sessionValue);
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });

    const response = await page.goto(route, { waitUntil: 'load' });
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForFunction(() => window.portfolioPerformance.lcp > 0);
    const metrics = await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const resources = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')];
      const bytes = resources.reduce((total, resource) => total + resource.encodedBodySize, 0);
      return { ...window.portfolioPerformance, bytes };
    });

    console.log(`${route} LCP ${Math.round(metrics.lcp)} ms | CLS ${metrics.cls.toFixed(3)} | ${Math.round(metrics.bytes / kib)} KiB initial response bodies`);
    expect(metrics.bytes, 'initial encoded response bodies').toBeGreaterThan(0);
    expect(metrics.bytes, 'initial encoded response bodies').toBeLessThanOrEqual(maxBytes);
    expect(metrics.lcp, 'cold mobile largest contentful paint (ms)').toBeLessThanOrEqual(4000);
    expect(metrics.cls, JSON.stringify({ metric: 'cold mobile cumulative layout shift', shifts: metrics.shifts })).toBeLessThanOrEqual(0.1);
    expect(mediaRequests, 'audio and video should wait for interaction').toEqual([]);
  });
}
