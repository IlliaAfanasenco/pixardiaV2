import { expect, test, type Page } from "@playwright/test";

const projectPath = "/en/projects/moneta-finance-analytics";

for (const width of [360, 390, 430]) {
    test(`mobile footer and marquee fit a ${width}px viewport`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== "chromium-mobile", "Uses the mobile browser project.");
        await page.setViewportSize({ width, height: 844 });
        await page.addInitScript(() => sessionStorage.setItem("pixardia:mobile-intro:complete", "1"));

        for (const path of ["/mobile-preview", projectPath]) {
            await page.goto(path);
            const wordmark = page.locator("[data-footer-wordmark] > a");
            await expect(wordmark).toBeVisible();
            await page.evaluate(() => document.fonts.ready.then(() => undefined));

            const bounds = await wordmark.evaluate((link) => {
                const text = document.createRange();
                text.selectNodeContents(link);
                return {
                    wordmarkRight: text.getBoundingClientRect().right,
                    containerRight: link.parentElement!.getBoundingClientRect().right,
                };
            });
            expect(bounds.wordmarkRight, path).toBeLessThanOrEqual(bounds.containerRight + 1);

            const widths = await page.evaluate(() => ({
                viewport: window.innerWidth,
                layout: document.documentElement.clientWidth,
                document: document.documentElement.scrollWidth,
            }));
            expect(widths, path).toEqual({ viewport: width, layout: width, document: width });

            if (path === "/mobile-preview") {
                const marquee = page.getByRole("group", { name: "Partner statistics" });
                await expect(marquee).toBeVisible();
                const animatedWidths = await marquee.evaluate((element) => {
                    const [animation] = element.getAnimations({ subtree: true });
                    if (!animation?.effect) throw new Error("Missing stats marquee animation");
                    animation.currentTime = Number(animation.effect.getComputedTiming().duration) / 2;
                    return [window.innerWidth, document.documentElement.scrollWidth];
                });
                expect(animatedWidths).toEqual([width, width]);
            }
        }
    });
}

async function expectRevealedExpertise(page: Page) {
    await expect(page.locator("html")).toHaveAttribute("data-cinematic-active", "neural");
    const heading = page.locator("[data-neural-header]");
    const core = page.locator("[data-neural-core]");
    await expect(heading).toBeInViewport();
    await expect(heading).toHaveCSS("opacity", "1");
    await expect(core).toBeInViewport();
    await expect(core).toHaveCSS("opacity", "1");
    for (const card of await page.locator("[data-neural-node]").all()) {
        await expect(card).toBeInViewport();
        await expect(card).toHaveCSS("opacity", "1");
    }
}

test.describe("desktop cinematic layout", () => {
    test.beforeEach(async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== "chromium-desktop", "Uses the desktop browser project.");
        await page.addInitScript(() => sessionStorage.setItem("pixardia:desktop-intro:complete", "1"));
    });

    for (const viewport of [{ width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
        test(`Expertise opens fully revealed at ${viewport.width}×${viewport.height}`, async ({ page }) => {
            await page.setViewportSize(viewport);
            await page.goto("/en");
            await expect(page.locator("html")).toHaveAttribute("data-cinematic-runtime", "ready");
            await page.getByRole("button", { name: "Go to Expertise" }).click();
            await expectRevealedExpertise(page);

            await page.goto("about:blank");
            await page.goto("/en#neural-system");
            await expectRevealedExpertise(page);
        });
    }

    test("the navigator leaves room for full labels and chapter content", async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto("/de");
        const navigator = page.locator("[data-cinematic-navigator]");
        await expect(page.locator("html")).toHaveAttribute("data-cinematic-runtime", "ready");
        await expect(navigator.getByRole("button")).toHaveCount(6);
        for (const label of await navigator.locator(".cinematic-navigator__label").all()) {
            const fits = await label.evaluate((element) => element.scrollWidth <= element.clientWidth);
            expect(fits, await label.textContent() ?? "").toBe(true);
        }

        for (const [target, content] of [
            ["crafting", "[data-process-advisor-window]"],
            ["product", "[data-cinematic-product-card]"],
            ["contact", "[data-contact-form]"],
        ]) {
            const control = navigator.locator(`[data-cinematic-nav-target="${target}"]`);
            await control.click();
            await expect(control).toHaveAttribute("aria-current", "step");
            await expect.poll(() => page.locator(content).evaluateAll((elements) => {
                const rail = document.querySelector("[data-cinematic-navigator]")!.getBoundingClientRect();
                return elements.length > 0 && elements.every((element) => element.getBoundingClientRect().right < rail.left);
            }), { message: `${target} content clears the navigator` }).toBe(true);
        }
    });

    test("Expertise remains available in document flow with reduced motion", async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/en#neural-system");
        await expect(page.locator("[data-cinematic-navigator]")).toBeHidden();
        await expect(page.locator("[data-neural-header]")).toBeInViewport();
        await expect(page.locator("[data-neural-header]")).toHaveCSS("opacity", "1");
    });
});
