import { expect, test } from "@playwright/test";
import { getProjectBySlug } from "../../content/projects";

const slug = "moneta-finance-analytics";
const slides = getProjectBySlug(slug)!.caseStudy.gallery!;
const triggerSelector = `#project-modal-trigger-${slug}`;
const closeName = "Close project dialog";
const nextName = "Show next project image";

test.describe("intercepted archive modal", () => {
    test.beforeEach(async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== "chromium-desktop", "Uses the desktop cinematic viewport.");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.addInitScript(() => sessionStorage.setItem("pixardia:desktop-intro:complete", "1"));
    });

    test("keeps a stale Hero hash from replaying on Back and restores the Archive through repeated closes", async ({ page }) => {
        await page.goto("/en#hero");
        const root = page.locator("html");
        const shell = page.locator("[data-site-shell]");
        const trigger = page.locator(triggerSelector);
        const modal = page.locator("[data-project-modal-state]");
        const close = modal.getByRole("button", { name: closeName });
        const scrollY = () => page.evaluate(() => window.scrollY);

        await expect(root).toHaveAttribute("data-cinematic-active", "hero");
        // Native scrolling leaves the original entry's Hero fragment in the URL.
        await trigger.evaluate((element) => {
            element.scrollIntoView({ behavior: "instant", block: "center" });
        });
        await expect(trigger).toBeInViewport();
        await expect(root).toHaveAttribute("data-cinematic-active", "archive");
        await expect(page).toHaveURL(/\/en#hero$/);
        await trigger.click({ trial: true });


        await trigger.evaluate((element) => {
            sessionStorage.removeItem("r1:scroll-before-click");

            element.addEventListener("pointerdown", () => {
                sessionStorage.setItem(
                    "r1:scroll-before-click",
                    String(window.scrollY),
                );
            }, { capture: true, once: true });
        });

        async function expectArchiveRestored() {
            await expect(modal).toHaveCount(0);
            await expect(page).toHaveURL(/\/en#hero$/);
            await expect(shell).not.toHaveAttribute("inert");
            await expect(shell).not.toHaveAttribute("aria-hidden");
            await expect(root).not.toHaveAttribute("data-project-modal-open");
            await expect(trigger).toBeFocused();
            await expect.poll(async () => Math.abs(await scrollY() - before)).toBeLessThanOrEqual(1);
            await expect(root).toHaveAttribute("data-cinematic-active", "archive");
        }

        await trigger.click();

        const capturedScroll = await page.evaluate(() =>
            sessionStorage.getItem("r1:scroll-before-click")
        );

        expect(capturedScroll).not.toBeNull();

        const before = Number(capturedScroll);
        expect(Number.isFinite(before)).toBe(true);

        console.log("R1_SCROLL_AT_POINTERDOWN=" + before);

        await expect(page).toHaveURL(`/en/projects/${slug}`);
        await expect(modal).toHaveAttribute("data-project-modal-state", "open");
        await expect(close).toBeFocused();
        await expect(shell).toHaveAttribute("inert", "");
        await expect(shell).toHaveAttribute("aria-hidden", "true");
        await expect.poll(async () => Math.abs(await scrollY() - before)).toBeLessThanOrEqual(1);

        await page.keyboard.press("Escape");
        await expect(modal).toHaveAttribute("data-project-modal-state", "closing");
        await expect(shell).toHaveAttribute("inert", "");
        await expect(root).toHaveCSS("overflow-y", "hidden");
        await page.keyboard.press("Escape");
        await expectArchiveRestored();

        await page.goForward();
        await expect(modal).toHaveAttribute("data-project-modal-state", "open");
        await close.click();
        await expectArchiveRestored();

        await trigger.click();
        await expect(modal).toHaveAttribute("data-project-modal-state", "open");
        await page.goBack();
        await expectArchiveRestored();

        await page.getByRole("button", { name: "Go to Products" }).click();
        await expect(page).toHaveURL(/\/en#process$/);
        await expect(root).toHaveAttribute("data-cinematic-active", "product");
        await page.getByRole("button", { name: "Go to Work" }).click();
        await expect(page).toHaveURL(/\/en#projects$/);
        await expect(root).toHaveAttribute("data-cinematic-active", "archive");
    });

    test("accumulates rapid gallery inputs and resets on reopen", async ({ page }) => {
        await page.goto("/en#projects");
        await expect(page.locator("html")).toHaveAttribute("data-cinematic-active", "archive");
        const trigger = page.locator(triggerSelector);
        const modal = page.locator("[data-project-modal-state]");
        const gallery = modal.locator("[data-project-gallery]");
        await trigger.click();
        await expect(modal).toHaveAttribute("data-project-modal-state", "open");
        const next = await modal.getByRole("button", { name: nextName }).elementHandle();
        if (!next) throw new Error("Missing the next image control");

        // Dispatch in one task so the inputs land before the fade timer.
        await gallery.evaluate((frame, nextButton) => {
            const start = new Touch({ identifier: 1, target: frame, clientX: 200, clientY: 100 });
            const end = new Touch({ identifier: 1, target: frame, clientX: 100, clientY: 100 });
            frame.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [start] }));
            frame.dispatchEvent(new TouchEvent("touchcancel", { bubbles: true }));
            frame.dispatchEvent(new TouchEvent("touchend", { bubbles: true, changedTouches: [end] }));
            (nextButton as HTMLButtonElement).click();
            (nextButton as HTMLButtonElement).click();
            frame.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        }, next);
        await expect(gallery).toHaveAttribute("data-gallery-index", "3");
        await expect(gallery.getByRole("img")).toHaveAttribute("alt", slides[3].media.alt.en);
        await expect(modal.locator("[data-project-gallery-caption]")).toContainText(slides[3].title.en);

        // Reverse a pending move back to the displayed image.
        await gallery.evaluate((frame, nextButton) => {
            (nextButton as HTMLButtonElement).click();
            frame.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
        }, next);
        await expect(gallery.getByRole("img")).toHaveClass(/opacity-100/);
        await expect(gallery).toHaveAttribute("data-gallery-index", "3");

        await modal.getByRole("button", { name: closeName }).click();
        await expect(modal).toHaveCount(0);
        await trigger.click();
        await expect(gallery).toHaveAttribute("data-gallery-index", "0");
    });

    test("closes and restores focus with reduced motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/en");
        const trigger = page.locator(triggerSelector);
        await trigger.scrollIntoViewIfNeeded();
        await trigger.click({ trial: true });

        await trigger.evaluate((element) => {
            sessionStorage.removeItem("r17:before");

            element.addEventListener("pointerdown", () => {
                sessionStorage.setItem(
                    "r17:before",
                    String(window.scrollY),
                );
            }, { capture: true, once: true });
        });
        const modal = page.locator("[data-project-modal-state]");
        const close = modal.getByRole("button", { name: closeName });

        await trigger.click();

        const captured = await page.evaluate(() =>
            sessionStorage.getItem("r17:before")
        );

        expect(captured).not.toBeNull();

        const before = Number(captured);
        expect(Number.isFinite(before)).toBe(true);

        console.log("R17_BEFORE=" + before);

        await expect(modal).toHaveAttribute("data-project-modal-state", "open");
        await expect(close).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(modal).toHaveCount(0);
        await expect(trigger).toBeFocused();
        console.log("R17_AFTER=" + await page.evaluate(() => window.scrollY));
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
    });
});

test("navigates and reopens a local Archive modal on mobile-preview with reduced motion", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-mobile", "Uses the dedicated mobile route.");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => sessionStorage.setItem("pixardia:mobile-intro:complete", "1"));
    await page.goto("/mobile-preview");

    const menuButton = page.locator('body > button[aria-controls="pixardia-mobile-menu"]');
    const menu = page.getByRole("dialog", { name: "Main navigation" });
    await menuButton.click();
    await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(menuButton).toBeFocused();

    await menuButton.click();
    await menu.getByRole("link", { name: "Projects" }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL("/mobile-preview#projects");
    await expect(page.locator('[data-mobile-section="archive"]')).toBeInViewport();

    const archive = page.locator('[data-mobile-section="archive"]');
    await archive.getByRole("button", { name: "Show more" }).click();
    const trigger = archive.locator(triggerSelector);
    await trigger.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    const modal = page.locator("[data-mobile-project-modal]");
    const gallery = modal.locator("[data-project-gallery]");
    const close = modal.getByRole("button", { name: closeName });

    for (const dismiss of [() => page.keyboard.press("Escape"), () => close.click()]) {
        await trigger.click();
        await expect(close).toBeFocused();
        await expect(gallery).toHaveAttribute("data-gallery-index", "0");
        await modal.getByRole("button", { name: nextName }).evaluate((button: HTMLButtonElement) => {
            button.click();
            button.click();
        });
        await expect(gallery).toHaveAttribute("data-gallery-index", "2");
        await expect(modal.locator("[data-project-gallery-caption]")).toContainText(slides[2].title.en);

        await dismiss();
        await expect(modal).toHaveCount(0);
        await expect(trigger).toBeFocused();
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
        await expect(page).toHaveURL("/mobile-preview#projects");
    }
});
