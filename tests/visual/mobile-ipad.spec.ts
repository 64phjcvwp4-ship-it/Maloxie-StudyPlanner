import { expect, Page, test } from '@playwright/test';

const FIXED_ISO = '2026-04-15T10:30:00.000Z';

async function installDeterministicEnvironment(page: Page) {
  await page.addInitScript((fixedIso: string) => {
    // 1. Deterministic Date without hijacking requestAnimationFrame
    const fixedTime = new Date(fixedIso).getTime();
    const OriginalDate = Date;

    class MockDate extends OriginalDate {
      constructor(...args: unknown[]) {
        if (args.length === 0) {
          super(fixedTime);
        } else {
          super(...(args as [string | number | Date]));
        }
      }
      static now() {
        return fixedTime;
      }
    }
    MockDate.UTC = OriginalDate.UTC;
    MockDate.parse = OriginalDate.parse;
    window.Date = MockDate as DateConstructor;

    // 2. Controllable rAF freeze gate for deterministic visual snapshots over WebGL canvases
    const origRaf = window.requestAnimationFrame.bind(window);
    const queuedCallbacks: FrameRequestCallback[] = [];
    (window as unknown as { __maloxieFreezeRaf?: boolean }).__maloxieFreezeRaf = false;
    (window as unknown as { __maloxieSetFreezeRaf?: (freeze: boolean) => void }).__maloxieSetFreezeRaf = (
      freeze: boolean
    ) => {
      (window as unknown as { __maloxieFreezeRaf?: boolean }).__maloxieFreezeRaf = freeze;
      if (!freeze) {
        while (queuedCallbacks.length > 0) {
          const cb = queuedCallbacks.shift();
          if (cb) origRaf(cb);
        }
      }
    };

    window.requestAnimationFrame = (cb: FrameRequestCallback) => {
      if ((window as unknown as { __maloxieFreezeRaf?: boolean }).__maloxieFreezeRaf) {
        queuedCallbacks.push(cb);
        return 0;
      }
      return origRaf(cb);
    };
  }, FIXED_ISO);

  // Prevent external font network stalls if environment has limited internet access
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.route('https://fonts.gstatic.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'font/woff2', body: '' })
  );
}

async function waitForAppReady(page: Page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
}

async function enterWorkspace(page: Page) {
  const introDialog = page.getByRole('dialog', { name: 'Maloxie intro' });
  if (await introDialog.isVisible().catch(() => false)) {
    const enterBtn = introDialog.getByRole('button', { name: /Open Planner|Continue as/i });
    await enterBtn.click();
    await expect(introDialog).toBeHidden({ timeout: 8_000 });
  }
  await page.waitForTimeout(250);
}

async function auditViewportIntegrity(page: Page, contextLabel: string) {
  const issues = await page.evaluate(() => {
    const vw = window.innerWidth;
    const docOverflow = document.documentElement.scrollWidth - vw;
    const offscreenElements: Array<{ tag: string; text: string; left: number; right: number }> = [];

    const candidates = document.querySelectorAll<HTMLElement>(
      'header, main, button, a, input, select, [role="button"], [role="switch"]'
    );
    for (const el of candidates) {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      // Ignore elements inside horizontal scroll tables/strips intentionally scrollable
      const scrollableAncestor = el.closest('.overflow-x-auto');
      if (scrollableAncestor) continue;

      if (rect.right > vw + 3 || rect.left < -3) {
        offscreenElements.push({
          tag: el.tagName.toLowerCase(),
          text: (el.getAttribute('aria-label') || el.innerText || '').trim().slice(0, 48),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
        });
      }
    }

    return {
      vw,
      scrollWidth: document.documentElement.scrollWidth,
      docOverflow,
      offscreenElements: offscreenElements.slice(0, 8),
    };
  });

  expect(
    issues.docOverflow,
    `Horizontal overflow detected in ${contextLabel}: scrollWidth=${issues.scrollWidth}, viewport=${issues.vw}`
  ).toBeLessThanOrEqual(2);

  expect(
    issues.offscreenElements,
    `Off-screen elements in ${contextLabel}: ${JSON.stringify(issues.offscreenElements)}`
  ).toEqual([]);
}

async function captureStableScreenshot(page: Page, snapshotName: string) {
  await page.evaluate(() => {
    const styleId = '__pw_freeze_css__';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
        }
      `;
      document.head.appendChild(style);
    }
    (window as unknown as { __maloxieSetFreezeRaf?: (f: boolean) => void }).__maloxieSetFreezeRaf?.(true);
  });

  await page.waitForTimeout(100);
  await expect(page).toHaveScreenshot(snapshotName, {
    animations: 'disabled',
    maxDiffPixelRatio: 0.04,
    timeout: 20_000,
  });

  await page.evaluate(() => {
    document.getElementById('__pw_freeze_css__')?.remove();
    (window as unknown as { __maloxieSetFreezeRaf?: (f: boolean) => void }).__maloxieSetFreezeRaf?.(false);
  });
}

async function navigateToSection(page: Page, sectionLabel: string) {
  const menuBtn = page.getByRole('button', { name: 'Open navigation menu' });
  if (await menuBtn.isVisible().catch(() => false)) {
    await menuBtn.click();
    await page.waitForTimeout(220);
  }
  const navBtn = page.getByRole('button', { name: new RegExp(sectionLabel, 'i') }).first();
  await navBtn.scrollIntoViewIfNeeded();
  await navBtn.click();
  await page.waitForTimeout(250);
}

test.describe('Phone & iPad Visual Regression + Responsive Audit', () => {
  test.beforeEach(async ({ page }) => {
    await installDeterministicEnvironment(page);
  });

  test('IntroSplash, Stay Signed In toggle, and navigation views fit viewport with visual baselines', async ({
    page,
    browserName,
  }, testInfo) => {
    expect(browserName).toBe('chromium');
    await waitForAppReady(page);

    // 1. IntroSplash check
    await auditViewportIntegrity(page, `${testInfo.project.name}:intro-splash`);
    await captureStableScreenshot(page, '01-intro-splash.png');

    // Enter workspace
    await enterWorkspace(page);

    // 2. Daily Study Board
    await auditViewportIntegrity(page, `${testInfo.project.name}:daily-board`);
    await captureStableScreenshot(page, '02-daily-board.png');

    // 3. Mobile / iPad Portrait Sidebar Drawer (and Stay Signed In switch check)
    const menuBtn = page.getByRole('button', { name: 'Open navigation menu' });
    if (await menuBtn.isVisible().catch(() => false)) {
      await menuBtn.click();
      await page.waitForTimeout(250);
      const staySwitch = page.getByRole('switch', { name: /Stay signed in automatically/i });
      await expect(staySwitch).toBeVisible();
      await expect(staySwitch).toHaveAttribute('aria-checked', 'true');
      await auditViewportIntegrity(page, `${testInfo.project.name}:sidebar-drawer`);
      await captureStableScreenshot(page, '03-sidebar-drawer.png');
      await page.getByRole('button', { name: 'Close navigation menu' }).click();
      await page.waitForTimeout(200);
    } else {
      const staySwitch = page.getByRole('switch', { name: /Stay signed in automatically/i });
      await expect(staySwitch).toBeVisible();
      await expect(staySwitch).toHaveAttribute('aria-checked', 'true');
    }

    // 4. Weekly Planner
    await navigateToSection(page, 'Weekly Planner');
    await auditViewportIntegrity(page, `${testInfo.project.name}:weekly-planner`);
    await captureStableScreenshot(page, '04-weekly-planner.png');

    // 5. Monthly Calendar
    await navigateToSection(page, 'Monthly Calendar');
    await auditViewportIntegrity(page, `${testInfo.project.name}:monthly-calendar`);
    await captureStableScreenshot(page, '05-monthly-calendar.png');

    // 6. Pomodoro & Deep Work
    await navigateToSection(page, 'Pomodoro');
    await expect(page.getByRole('button', { name: 'Toggle Pomodoro timer notifications' })).toBeVisible();
    await auditViewportIntegrity(page, `${testInfo.project.name}:pomodoro-focus`);
    await captureStableScreenshot(page, '06-pomodoro-focus.png');

    // 7. Energy, Breaks & Distractions
    await navigateToSection(page, 'Energy & Breaks');
    await auditViewportIntegrity(page, `${testInfo.project.name}:wellness-log`);
    await captureStableScreenshot(page, '07-wellness-log.png');

    // 8. Academics
    await navigateToSection(page, 'Subjects & Grades');
    await auditViewportIntegrity(page, `${testInfo.project.name}:academics`);
    await captureStableScreenshot(page, '08-academics.png');

    // 9. Review & Mastery
    await navigateToSection(page, 'Review & Methods');
    await auditViewportIntegrity(page, `${testInfo.project.name}:review-mastery`);
    await captureStableScreenshot(page, '09-review-mastery.png');

    // 10. Maloxie AI
    await navigateToSection(page, 'Maloxie AI');
    await auditViewportIntegrity(page, `${testInfo.project.name}:maloxie-ai`);
    await captureStableScreenshot(page, '10-maloxie-ai.png');

    // 11. Reminders Modal
    await page.getByRole('button', { name: 'Open timer and habit reminders' }).click();
    await expect(page.getByRole('dialog', { name: /Timer & Habit Reminders/i })).toBeVisible();
    await auditViewportIntegrity(page, `${testInfo.project.name}:reminders-modal`);
    await captureStableScreenshot(page, '11-reminders-modal.png');
  });

  test('PWA manifest, service worker, offline indicator, and habit reminders work end-to-end', async ({
    page,
    context,
  }, testInfo) => {
    await waitForAppReady(page);
    await enterWorkspace(page);

    // 1. Web App Manifest served properly
    const manifestRes = await page.request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.short_name).toBe('Maloxie');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.some((i: { sizes?: string }) => i.sizes === '192x192')).toBe(true);
    expect(manifest.icons.some((i: { sizes?: string }) => i.sizes === '512x512')).toBe(true);

    // 2. Service worker registers
    const swRegistered = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false;
      const reg = await Promise.race([
        navigator.serviceWorker.ready.then(() => true),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 4000)),
      ]);
      return reg;
    });
    expect(swRegistered).toBe(true);

    // 3. Offline banner appears when network drops and disappears when restored
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(
      page.getByText(/Offline mode active — cached workspace and local edits/i)
    ).toBeVisible();
    await auditViewportIntegrity(page, `${testInfo.project.name}:offline-banner`);

    await context.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await expect(
      page.getByText(/Offline mode active — cached workspace and local edits/i)
    ).toBeHidden();

    // 4. Add custom habit reminder & fire Test Alert banner
    await page.getByRole('button', { name: 'Open timer and habit reminders' }).click();
    await page.getByLabel('Custom habit reminder title').fill('Evening Flashcards');
    await page.getByLabel('Custom habit reminder time').fill('21:15');
    await page.getByRole('button', { name: /^Add$/i }).click();
    await expect(page.getByText('Evening Flashcards')).toBeVisible();

    await page.getByRole('button', { name: /Test Alert/i }).click();
    await page.getByRole('button', { name: 'Close reminders modal' }).click();
    await expect(page.getByText('Maloxie Study Reminder')).toBeVisible();
  });
});
