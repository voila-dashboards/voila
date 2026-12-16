// Copyright (c) Jupyter Development Team.
// Distributed under the terms of the Modified BSD License.

import { expect, test } from '@playwright/test';

/**
 * Count the script elements added to the document during the given time.
 */
function countInsertedScripts(duration: number): Promise<number> {
  return new Promise((resolve) => {
    let count = 0;
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeName === 'SCRIPT') {
            count++;
          }
        });
      }
    });
    observer.observe(document, { childList: true, subtree: true });
    setTimeout(() => {
      observer.disconnect();
      resolve(count);
    }, duration);
  });
}

test.describe('Voila as a Jupyter Server extension', () => {
  /**
   * Regression test for the MathJax loader loop:
   * https://github.com/voila-dashboards/voila/pull/1571
   */
  test('Render LaTeX with MathJax', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto('voila/render/latex.ipynb');

    // The frontend adds the output of the code cell when the app is started.
    const latexOutput = page.locator('.jp-RenderedLatex');
    await expect(latexOutput).toBeVisible({ timeout: 30000 });

    await expect
      .soft(page.locator('.jp-MarkdownOutput mjx-container'))
      .toHaveCount(2, { timeout: 5000 });
    await expect
      .soft(latexOutput.locator('mjx-container'))
      .toHaveCount(1, { timeout: 5000 });

    const insertedScripts = await page.evaluate(countInsertedScripts, 2000);
    expect
      .soft(insertedScripts, 'script elements inserted in 2 seconds')
      .toBe(0);
    expect.soft(pageErrors, 'uncaught page errors').toEqual([]);
  });
});
