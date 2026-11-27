import {
    expect,
    test,
} from "@playwright/test";
import { getProjectBySlug } from "../../content/projects";

const projectSlug =
    "pixardia-digital-studio";

test.describe(
    "core navigation",
    () => {
        test(
            "uses cinematic navigation on desktop and document flow on mobile",
            async ({ page }, testInfo) => {
                if (!testInfo.project.name.includes("mobile")) {
                    await page.setViewportSize({
                        width: 1440,
                        height: 900,
                    });
                }

                await page.goto("/en");

                const navigator =
                    page.getByRole(
                        "navigation",
                        {
                            name:
                                "Homepage presentation scenes",
                        },
                    );

                if (
                    testInfo.project.name.includes(
                        "mobile",
                    )
                ) {
                    await expect(
                        page.locator(
                            "[data-cinematic-navigator]",
                        ),
                    ).toBeHidden();

                    await expect(
                        page.locator("html"),
                    ).not.toHaveAttribute(
                        "data-cinematic-runtime",
                        "ready",
                    );

                    const heroScene =
                        page.locator(
                            '[data-cinematic-scene="hero"]',
                        );

                    await expect(
                        heroScene,
                    ).toBeVisible();

                    await expect(
                        heroScene,
                    ).not.toHaveAttribute(
                        "aria-hidden",
                        "",
                    );

                    const archiveSection =
                        page.locator("#projects");

                    await archiveSection
                        .scrollIntoViewIfNeeded();

                    await expect(
                        archiveSection,
                    ).toBeInViewport();

                    return;
                }

                await expect(
                    navigator,
                ).toBeVisible();

                await navigator.getByRole(
                    "button",
                    {
                        name: "Go to Expertise",
                    },
                ).click();

                await expect(
                    page.locator("html"),
                ).toHaveAttribute(
                    "data-cinematic-active",
                    "neural",
                    {
                        timeout: 10_000,
                    },
                );

                await navigator.getByRole(
                    "button",
                    {
                        name: "Go to Contact",
                    },
                ).click();

                await expect(
                    page.locator("html"),
                ).toHaveAttribute(
                    "data-cinematic-active",
                    "contact",
                    {
                        timeout: 10_000,
                    },
                );

                await expect(page).toHaveURL(/\/en$/);

                await navigator.getByRole(
                    "button",
                    {
                        name: "Go to Agency",
                    },
                ).click();

                await expect(
                    page.locator("html"),
                ).toHaveAttribute(
                    "data-cinematic-active",
                    "hero",
                    {
                        timeout: 10_000,
                    },
                );
            },
        );

        test(
            "opens project as intercepted modal and restores homepage position",
            async ({ page }, testInfo) => {
                if (!testInfo.project.name.includes("mobile")) {
                    await page.setViewportSize({
                        width: 1440,
                        height: 900,
                    });
                }

                await page.addInitScript(() => sessionStorage.setItem("pixardia:desktop-intro:complete", "1"));
                await page.goto("/en");
                if (!testInfo.project.name.includes("mobile")) {
                    await expect(page.locator("html")).toHaveAttribute("data-cinematic-runtime", "ready");
                }

                const projectLink =
                    page.locator(
                        `a[href="/en/projects/${projectSlug}"]`,
                    ).first();

                await projectLink
                    .scrollIntoViewIfNeeded();

                await expect(
                    projectLink,
                ).toBeVisible();

                const beforeOpen =
                    await page.evaluate(
                        () => window.scrollY,
                    );

                await projectLink.click();

                await expect(
                    page,
                ).toHaveURL(
                    new RegExp(
                        `/projects/${projectSlug}$`,
                    ),
                );

                const dialog =
                    page.getByRole(
                        "dialog",
                    );

                await expect(
                    dialog,
                ).toBeVisible();

                const siteShell =
                    page.locator(
                        "[data-site-shell]",
                    );

                await expect(
                    siteShell,
                ).toHaveAttribute(
                    "inert",
                    "",
                );

                await expect(
                    siteShell,
                ).toHaveAttribute(
                    "aria-hidden",
                    "true",
                );

                await expect(
                    dialog.getByRole(
                        "heading",
                        {
                            level: 1,
                            name: /pixardia/i,
                        },
                    ),
                ).toBeVisible();

                await expect(
                    dialog.getByText(
                        "Engine & Logic",
                        {
                            exact: true,
                        },
                    ),
                ).toBeVisible();

                const modalScrollStart =
                    await page.evaluate(
                        () => window.scrollY,
                    );

                await page.mouse.wheel(0, 1400);
                await page.keyboard.press(
                    "PageDown",
                );
                await page.keyboard.press(
                    "ArrowDown",
                );
                await page.evaluate(() => new Promise<void>((resolve) => {
                    requestAnimationFrame(() => resolve());
                }));

                const modalScrollAfterWheel =
                    await page.evaluate(
                        () => window.scrollY,
                    );

                expect(
                    Math.abs(
                        modalScrollAfterWheel -
                        modalScrollStart,
                    ),
                ).toBeLessThan(2);

                const closeButton =
                    dialog.getByRole(
                        "button",
                        {
                            name: /close/i,
                        },
                    );

                await expect(
                    closeButton,
                ).toBeVisible();

                await closeButton.click();

                await expect(
                    dialog,
                ).toBeHidden();

                await expect(
                    page,
                ).toHaveURL(
                    /\/en$/,
                );

                await expect(
                    siteShell,
                ).not.toHaveAttribute(
                    "inert",
                    "",
                );

                await expect(
                    siteShell,
                ).not.toHaveAttribute(
                    "aria-hidden",
                    "true",
                );

                await expect(
                    projectLink,
                ).toBeVisible();

                await expect
                    .poll(
                        async () => {
                            const afterClose =
                                await page.evaluate(
                                    () => window.scrollY,
                                );

                            return Math.abs(
                                afterClose -
                                beforeOpen,
                            );
                        },
                        {
                            timeout: 3_000,
                        },
                    )
                    .toBeLessThanOrEqual(1);

                await expect(
                    projectLink,
                ).toBeFocused();

                await expect(
                    siteShell,
                ).not.toHaveAttribute(
                    "inert",
                    "",
                );

                await expect(
                    siteShell,
                ).not.toHaveAttribute(
                    "aria-hidden",
                    "true",
                );

                const navigator =
                    page.getByRole(
                        "navigation",
                        {
                            name:
                                "Homepage presentation scenes",
                        },
                    );

                if (
                    testInfo.project.name.includes(
                        "mobile",
                    )
                ) {
                    await expect(
                        page.locator(
                            "[data-cinematic-navigator]",
                        ),
                    ).toBeHidden();

                    const contactSection =
                        page.locator("#contact");

                    await contactSection
                        .scrollIntoViewIfNeeded();

                    await expect(
                        contactSection,
                    ).toBeInViewport();

                    return;
                }

                await navigator.getByRole(
                    "button",
                    {
                        name: "Go to Contact",
                    },
                ).click();

                await expect(
                    page.locator("html"),
                ).toHaveAttribute(
                    "data-cinematic-active",
                    "contact",
                    {
                        timeout: 10_000,
                    },
                );
            },
        );

        test(
            "loads project-specific modal data and closes with Escape",
            async ({ page }) => {
                await page.goto("/en");

                const moneta = getProjectBySlug("moneta-finance-analytics")!;
                const monetaLink =
                    page.locator(
                        'a[href="/en/projects/moneta-finance-analytics"]',
                    ).first();

                await monetaLink
                    .scrollIntoViewIfNeeded();

                await expect(
                    monetaLink,
                ).toBeVisible();

                await monetaLink.click();

                await expect(page).toHaveURL(
                    /\/projects\/moneta-finance-analytics$/,
                );

                const dialog =
                    page.getByRole("dialog");

                await expect(
                    dialog.getByRole(
                        "heading",
                        {
                            level: 1,
                            name: /moneta/i,
                        },
                    ),
                ).toBeVisible();

                const monetaGallery =
                    dialog.locator(
                        "[data-project-gallery]",
                    );

                await expect(
                    monetaGallery,
                ).toHaveAttribute(
                    "data-gallery-count",
                    String(moneta.caseStudy.gallery!.length),
                );

                await expect(
                    monetaGallery,
                ).toHaveAttribute(
                    "data-gallery-index",
                    "0",
                );

                await expect(
                    dialog.getByRole(
                        "button",
                        {
                            name:
                                "Show next project image",
                        },
                    ),
                ).toBeVisible();

                await expect(
                    dialog.getByText(
                        moneta.caseStudy.visualSystem.colors[0].value,
                        {
                            exact: false,
                        },
                    ),
                ).toBeVisible();

                await expect(
                    page.locator("html"),
                ).toHaveAttribute(
                    "data-project-modal-open",
                    "true",
                );

                await page.keyboard.press(
                    "Escape",
                );

                await expect(dialog).toBeHidden();
                await expect(monetaLink).toBeFocused();
            },
        );

        test(
            "supports project gallery controls, keyboard navigation and reset",
            async ({ page }) => {
                test.slow();

                await page.goto("/en");

                const projectLink =
                    page.locator(
                        `a[href="/en/projects/${projectSlug}"]`,
                    ).first();

                await projectLink
                    .scrollIntoViewIfNeeded();

                await expect(
                    projectLink,
                ).toBeVisible();

                await projectLink.click();

                await expect(page).toHaveURL(
                    new RegExp(
                        `/projects/${projectSlug}$`,
                    ),
                    {
                        timeout: 15_000,
                    },
                );

                const dialog =
                    page.getByRole("dialog");

                await expect(dialog).toBeVisible();

                const gallery =
                    dialog.locator(
                        "[data-project-gallery]",
                    );

                const slides = getProjectBySlug(projectSlug)!.caseStudy.gallery!;
                await expect(gallery).toHaveAttribute(
                    "data-gallery-count",
                    String(slides.length),
                );

                await expect(gallery).toHaveAttribute(
                    "data-gallery-index",
                    "0",
                );

                await dialog.getByRole(
                    "button",
                    {
                        name:
                            "Show next project image",
                    },
                ).click();

                await expect(gallery).toHaveAttribute(
                    "data-gallery-index",
                    "1",
                );

                await gallery.focus();
                await page.keyboard.press(
                    "ArrowRight",
                );

                await expect(gallery).toHaveAttribute(
                    "data-gallery-index",
                    "2",
                );

                await dialog.getByRole("button", { name: `Show image ${slides.length} of ${slides.length}` }).click();
                await expect(gallery).toHaveAttribute("data-gallery-index", String(slides.length - 1));

                await gallery.dispatchEvent(
                    "touchstart",
                    {
                        touches: [
                            {
                                identifier: 1,
                                clientX: 240,
                                clientY: 120,
                            },
                        ],
                    },
                );

                await gallery.dispatchEvent(
                    "touchend",
                    {
                        touches: [],
                        changedTouches: [
                            {
                                identifier: 1,
                                clientX: 80,
                                clientY: 120,
                            },
                        ],
                    },
                );

                await expect(gallery).toHaveAttribute(
                    "data-gallery-index",
                    "0",
                );

                await dialog.getByRole(
                    "button",
                    {
                        name: /close/i,
                    },
                ).click();

                await expect(dialog).toBeHidden();
                await expect(page).toHaveURL(/\/en$/);

                await expect(
                    projectLink,
                ).toBeVisible();

                await expect(
                    projectLink,
                ).toBeFocused();

                await projectLink.click();

                await expect(page).toHaveURL(
                    new RegExp(
                        `/projects/${projectSlug}$`,
                    ),
                    {
                        timeout: 15_000,
                    },
                );

                const reopenedDialog =
                    page.getByRole("dialog");

                await expect(
                    reopenedDialog,
                ).toBeVisible();

                const reopenedGallery =
                    reopenedDialog.locator(
                        "[data-project-gallery]",
                    );

                await expect(
                    reopenedGallery,
                ).toHaveAttribute(
                    "data-gallery-index",
                    "0",
                );
            },
        );

        test(
            "keeps display-only technology tags neutral and out of the tab order",
            async ({ page }) => {
                await page.goto("/en");

                await page.locator(
                    'a[href="/en/projects/moneta-finance-analytics"]',
                ).first().click();

                const tags = page
                    .getByRole("dialog")
                    .locator(
                        "[data-project-technology]",
                    );

                await expect(
                    tags.first(),
                ).toBeVisible();

                expect(
                    await tags.count(),
                ).toBeGreaterThan(1);

                const defaultColors =
                    await tags.evaluateAll(
                        (elements) =>
                            elements.map(
                                (element) => ({
                                    border:
                                    getComputedStyle(
                                        element,
                                    ).borderColor,
                                    text: getComputedStyle(
                                        element,
                                    ).color,
                                }),
                            ),
                    );

                expect(
                    new Set(
                        defaultColors.map(
                            (color) =>
                                `${color.border}/${color.text}`,
                        ),
                    ).size,
                ).toBe(1);

                const tagSemantics =
                    await tags.evaluateAll(
                        (elements) =>
                            elements.map(
                                (element) => ({
                                    tagName:
                                    element.tagName,
                                    tabIndex:
                                    (
                                        element as HTMLElement
                                    ).tabIndex,
                                    role:
                                        element.getAttribute(
                                            "role",
                                        ),
                                }),
                            ),
                    );

                expect(
                    tagSemantics.every(
                        (tag) =>
                            tag.tagName === "SPAN" &&
                            tag.tabIndex === -1 &&
                            tag.role === null,
                    ),
                ).toBe(true);
            },
        );

        test(
            "renders canonical project page on direct navigation",
            async ({ page }) => {
                await page.goto(
                    `/en/projects/${projectSlug}`,
                );

                await expect(
                    page.getByRole(
                        "heading",
                        {
                            level: 1,
                            name: /pixardia/i,
                        },
                    ),
                ).toBeVisible();

                await expect(
                    page.getByRole("heading", { name: "Project overview", exact: true }),
                ).toBeVisible();

                await expect(
                    page.getByRole(
                        "dialog",
                    ),
                ).toHaveCount(0);
            },
        );

        test(
            "returns a real 404 for an unknown route",
            async ({ page }) => {
                const response =
                    await page.goto(
                        "/en/this-route-does-not-exist-e2e",
                    );

                expect(
                    response,
                ).not.toBeNull();

                expect(
                    response?.status(),
                ).toBe(404);

                await expect(
                    page.locator(
                        "body",
                    ),
                ).toBeVisible();
            },
        );
    },
);

test.describe(
    "responsive foundation",
    () => {
        test(
            "homepage has no document-level horizontal overflow",
            async ({ page }) => {
                await page.goto("/en");

                const dimensions =
                    await page.evaluate(
                        () => ({
                            scrollWidth:
                            document
                                .documentElement
                                .scrollWidth,

                            clientWidth:
                            document
                                .documentElement
                                .clientWidth,
                        }),
                    );

                expect(
                    dimensions.scrollWidth,
                ).toBeLessThanOrEqual(
                    dimensions.clientWidth +
                    2,
                );
            },
        );

        for (const viewport of [
            { width: 1710, height: 950 },
            { width: 1512, height: 820 },
            { width: 1440, height: 800 },
            { width: 1280, height: 800 },
            { width: 1280, height: 720 },
        ]) {
            test(`Pixardia desktop modal reaches the last block at ${viewport.width}x${viewport.height}`, async ({ page }, testInfo) => {
                test.skip(testInfo.project.name !== "chromium-desktop", "Desktop Project View.");
                await page.setViewportSize(viewport);
                await page.goto("/en");

                const root = page.locator("html");
                const cinematic = viewport.height >= 800;
                await expect(root).toHaveAttribute("data-motion-runtime", "ready");
                await page.waitForFunction(() => !document.documentElement.hasAttribute("data-desktop-intro"));
                if (cinematic) {
                    await expect(root).toHaveAttribute("data-cinematic-runtime", "ready");
                    await page.locator('[data-cinematic-nav-target="archive"]').click();
                    await expect(root).toHaveAttribute("data-cinematic-active", "archive");
                } else {
                    await expect(root).not.toHaveAttribute("data-cinematic-runtime", "ready");
                }

                const archiveUrl = page.url();
                const trigger = page.locator(`#projects #project-modal-trigger-${projectSlug}`);
                await trigger.click();
                await expect(page).toHaveURL(`/en/projects/${projectSlug}`);
                const modal = page.locator('[data-project-modal-state="open"]');
                await expect(modal.getByRole("heading", { level: 1, name: /pixardia/i })).toBeVisible();
                await expect(page.locator("[data-site-shell]")).toHaveAttribute("inert", "");
                if (cinematic) {
                    await expect(root).toHaveAttribute("data-cinematic-active", "archive");
                }

                const panel = modal.locator('[data-project-modal-panel="right"]');
                const footer = panel.locator(":scope > :last-child");
                const cta = modal.locator("[data-project-commercial-cta]");
                await expect(cta).toBeInViewport({ ratio: 1 });
                await expect.poll(() => cta.evaluate((element) => {
                    const rect = element.getBoundingClientRect();
                    return element.contains(document.elementFromPoint(
                        rect.left + rect.width / 2,
                        rect.top + rect.height / 2,
                    ));
                })).toBe(true);

                const backgroundY = await page.evaluate(() => window.scrollY);
                const scrollRange = await panel.evaluate((element) => element.scrollHeight - element.clientHeight);
                if (scrollRange > 1) {
                    const bounds = await panel.boundingBox();
                    expect(bounds).not.toBeNull();
                    if (!bounds) throw new Error("Project View right panel is missing");
                    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
                    await page.mouse.wheel(0, scrollRange + 200);
                    await expect.poll(() => panel.evaluate((element) =>
                        element.scrollHeight - element.clientHeight - element.scrollTop,
                    )).toBeLessThanOrEqual(1);

                    // Wheel at the boundary must not chain to the background.
                    await page.mouse.wheel(0, 440);
                }
                await expect(footer).toBeInViewport({ ratio: 0.98 });
                await expect.poll(() => footer.evaluate((element) => {
                    const rect = element.getBoundingClientRect();
                    return rect.bottom <= window.innerHeight + 1 && element.contains(document.elementFromPoint(
                        rect.left + rect.width / 2,
                        rect.top + rect.height / 2,
                    ));
                })).toBe(true);

                // Wheel over the modal rail must also leave the background fixed.
                await page.mouse.move(viewport.width / 2, viewport.height * 0.8);
                await page.mouse.wheel(0, 440);
                await page.evaluate(() => new Promise<void>((resolve) => {
                    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
                }));
                expect(await page.evaluate(() => window.scrollY)).toBe(backgroundY);
                expect(await panel.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);

                await modal.getByRole("button", { name: "Close project dialog" }).click();
                await expect(page).toHaveURL(archiveUrl);
                await expect(page.locator("[data-project-modal-state]")).toHaveCount(0);
                await expect(trigger).toBeFocused();
                await expect(root).not.toHaveAttribute("data-project-modal-open", "true");

                await page.goForward();
                await expect(page).toHaveURL(`/en/projects/${projectSlug}`);
                await expect(modal).toBeVisible();
                await page.goBack();
                await expect(page).toHaveURL(archiveUrl);
                await expect(page.locator("[data-project-modal-state]")).toHaveCount(0);
                await expect(trigger).toBeFocused();
                await expect(root).not.toHaveAttribute("data-project-modal-open", "true");
                if (cinematic) {
                    await expect(root).toHaveAttribute("data-cinematic-runtime", "ready");
                    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(backgroundY);
                    await page.mouse.move(viewport.width / 2, viewport.height / 2);
                    await page.mouse.wheel(0, 440);
                    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(backgroundY);
                }
            });
        }

        test(
            "project modal remains usable at the active viewport",
            async ({ page }) => {
                await page.goto("/en");

                const projectLink =
                    page.locator(
                        `a[href="/en/projects/${projectSlug}"]`,
                    ).first();

                await projectLink
                    .scrollIntoViewIfNeeded();

                await expect(
                    projectLink,
                ).toBeVisible();

                await projectLink.click();

                const dialog =
                    page.getByRole(
                        "dialog",
                    );

                await expect(
                    dialog,
                ).toBeVisible();

                await expect(
                    dialog.getByRole(
                        "heading",
                        {
                            level: 1,
                            name: /pixardia/i,
                        },
                    ),
                ).toBeVisible();
            },
        );
    },
);
