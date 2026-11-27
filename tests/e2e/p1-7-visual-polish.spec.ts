import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { translator } from "../../i18n/getDictionary";

const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page, baseURL }) => {
    const issues: string[] = [];
    errors.set(page, issues);
    page.on("pageerror", (error) => issues.push(error.message));
    page.on("console", (message) => {
        if (message.type() === "error") issues.push(message.text());
    });
    page.on("response", (response) => {
        if (response.status() >= 400) issues.push(`${response.status()} ${response.url()}`);
    });
    await page.route("**/*", (route) => {
        const request = route.request();
        if (new URL(request.url()).origin !== new URL(baseURL!).origin || request.method() !== "GET") {
            return route.abort();
        }
        return route.continue();
    });
    await page.addInitScript(() => {
        sessionStorage.setItem("pixardia:desktop-intro:complete", "1");
        sessionStorage.setItem("pixardia:mobile-intro:complete", "1");
    });
});

test.afterEach(async ({ page }) => {
    expect(errors.get(page)).toEqual([]);
});

async function capture(page: Page, name: string) {
    const folder = process.env.PIXARDIA_SCREENSHOTS;
    if (folder) {
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: resolve(folder, `${name}.png`), animations: "disabled" });
    }
}

type Box = { x: number; y: number; width: number; height: number };

function boxOverlaps(a: Box, b: Box) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

for (const width of [1440, 1280, 1279, 1199, 999, 900, 768]) {
    for (const locale of ["en", "de"] as const) {
        test(`desktop Hero ${locale} at ${width}px`, async ({ page }, testInfo) => {
            test.skip(testInfo.project.name !== "chromium-desktop");
            await page.setViewportSize({ width, height: 900 });
            await page.goto(`/${locale}`);
            if (width >= 1280) {
                await expect(page.locator("[data-cinematic-stage]")).toHaveAttribute("data-cinematic-mode", "desktop");
            }
            await page.evaluate(() => document.fonts.ready);
            const copy = page.locator("#hero .hero-copy");
            const visual = page.locator("#hero .hero-character canvas");
            await expect(copy).toBeVisible();
            await expect(visual).toBeVisible();
            await expect.poll(async () => {
                const [text, canvas] = await Promise.all([copy.boundingBox(), visual.boundingBox()]);
                return text && canvas && boxOverlaps(text, canvas);
            }).toBe(false);
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
            await capture(page, `hero-${locale}-${width}`);
        });
    }
}

test("Project Desk keeps Skip, multi-select, Continue and Back", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en");
    await page.locator('[data-cinematic-nav-target="crafting"]').click();
    const desk = page.getByRole("log", { name: "Project Desk conversation" });
    await expect(desk).toBeVisible();
    await capture(page, "process-initial");
    await page.getByRole("button", { name: /Build something new/i }).click();
    await desk.getByRole("button", { name: "Web application", exact: true }).click();
    await desk.getByRole("button", { name: "Skip", exact: true }).click();
    const continueButton = desk.getByRole("button", { name: /Continue/i });
    await expect(continueButton).toBeDisabled();
    const dashboard = desk.getByRole("button", { name: "Dashboard", exact: true });
    await dashboard.click();
    await expect(dashboard).toHaveAttribute("aria-pressed", "true");
    await capture(page, "process-multi-select");
    await continueButton.click();
    await expect(desk.getByText("Do you have a budget range in mind?")).toBeVisible();
    await page.locator("[data-process-desk-toolbar]").getByRole("button", { name: /Back/i }).click();
    await expect(dashboard).toBeVisible();
    await page.locator('[data-cinematic-nav-target="product"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-cinematic-active", "product");
    await expect(page.locator("[data-cinematic-product-card]:visible")).toHaveCount(4);
    await capture(page, "products-and-launch-handoff");
});

async function positionContact(page: Page, viewportFraction: number) {
    await page.locator("#contact").evaluate((section, fraction) => {
        window.scrollBy({ top: section.getBoundingClientRect().top - window.innerHeight * fraction, behavior: "instant" });
    }, viewportFraction);
}

test("Work to Contact follows scroll in both directions", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en");
    await page.locator('[data-cinematic-nav-target="archive"]').click();
    const root = page.locator("html");
    const contact = page.locator("#contact");
    await expect(root).toHaveAttribute("data-cinematic-active", "archive");
    await positionContact(page, 0.92);
    await expect(contact).toHaveCSS("opacity", "0");
    await capture(page, "work-before-contact");

    await positionContact(page, 0.7);
    await expect.poll(async () => Number(await contact.evaluate((node) => getComputedStyle(node).opacity))).toBeGreaterThan(0);
    await expect(root).toHaveAttribute("data-cinematic-active", "archive");
    await capture(page, "work-contact-transition");

    await positionContact(page, 0.25);
    await expect(contact).toHaveCSS("opacity", "1");
    await expect(root).toHaveAttribute("data-cinematic-active", "contact");
    await positionContact(page, 0.92);
    await expect(root).toHaveAttribute("data-cinematic-active", "archive");
    await expect(contact).toHaveCSS("opacity", "0");
    await positionContact(page, 0.25);
    await expect(contact).toHaveCSS("opacity", "1");
    await expect(root).toHaveAttribute("data-cinematic-active", "contact");
});

for (const locale of ["en", "de"] as const) {
    test(`catalog, project context and modal history in ${locale}`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== "chromium-desktop");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        const catalog = `/${locale}/projects`;
        const slug = "nordmarkt-commerce";
        const modalPath = new RegExp(`/${locale}/projects/${slug}$`);
        const contactPath = new RegExp(`/${locale}/contact\\?project=${slug}$`);
        await page.goto(catalog);
        await expect(page.locator(".catalog-card")).toHaveCount(4);
        await expect(page.locator(".catalog-preview:visible")).toHaveCount(4);
        await capture(page, `catalog-${locale}`);

        const trigger = page.locator(`#project-modal-trigger-${slug}`);
        const dialog = page.getByRole("dialog");
        await trigger.click();
        await expect(page).toHaveURL(modalPath);
        await expect(dialog).toHaveAttribute("aria-labelledby", `project-modal-title-${slug}`);
        await dialog.locator("[data-project-commercial-cta]").click();
        await expect(page).toHaveURL(contactPath);
        await expect(dialog).toHaveCount(0);
        const form = page.locator("[data-contact-form]");
        await expect(form.locator("select")).toHaveValue("ECOMMERCE");
        await expect(form.locator('input[name="privacyAccepted"]')).toBeVisible();
        await capture(page, `contact-${locale}`);

        await page.goBack();
        await expect(page).toHaveURL(modalPath);
        await expect(dialog).toHaveAttribute("aria-labelledby", `project-modal-title-${slug}`);
        await capture(page, `restored-modal-${locale}`);
        await page.goForward();
        await expect(page).toHaveURL(contactPath);
        await expect(dialog).toHaveCount(0);
        await expect(form.locator("select")).toHaveValue("ECOMMERCE");

        await page.goBack();
        await dialog.getByRole("button", { name: translator(locale)("Close project dialog") }).click();
        await expect(trigger).toBeFocused();
        await expect(dialog).toHaveCount(0);
        await page.goForward();
        await expect(dialog).toBeVisible();
        await page.goBack();
        await expect(dialog).toHaveCount(0);
    });
}

test("phone route retains the localized contact form and no desktop catalog layout", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-mobile");
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/mobile-preview/de?project=nordmarkt-commerce#contact");
    await expect(page.locator('#contact input[name="projectType"][value="web"]')).toBeChecked();
    await expect(page.locator('#contact input[name="privacyAccepted"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    await capture(page, "mobile-de-contact");
    await page.goto("/de/projects");
    await expect(page.locator(".catalog-preview:visible")).toHaveCount(0);
});
