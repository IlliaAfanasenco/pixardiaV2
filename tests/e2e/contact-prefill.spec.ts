import { expect, test, type Locator, type Page } from "@playwright/test";
import { getDictionary } from "../../i18n/getDictionary";
import type { ServiceCode } from "../../types/services";

const locale = "de";
const draft = {
    name: "Contact Prefill Tester",
    email: "tester@example.invalid",
    message: "Please review the requirements for our new digital project.",
};

function contactPath(mobile: boolean, query: string) {
    return mobile ? `/mobile-preview/${locale}?${query}#contact` : `/${locale}/contact?${query}`;
}

function contactForm(page: Page) {
    return page.locator("#contact form");
}

function radio(form: Locator, category: string) {
    return form.locator(`input[name="projectType"][value="${category}"]`);
}

async function expectSelection(form: Locator, mobile: boolean, serviceCode: ServiceCode, category: string) {
    if (mobile) await expect(radio(form, category)).toBeChecked();
    else await expect(form.locator('select[name="serviceCode"]')).toHaveValue(serviceCode);
}

async function fillDraft(form: Locator) {
    await form.locator('input[name="name"]').fill(draft.name);
    await form.locator('input[name="email"]').fill(draft.email);
    await form.locator('textarea[name="message"]').fill(draft.message);
    await form.locator('input[name="privacyAccepted"]').check();
}

async function expectDraft(form: Locator) {
    await expect(form.locator('input[name="name"]')).toHaveValue(draft.name);
    await expect(form.locator('input[name="email"]')).toHaveValue(draft.email);
    await expect(form.locator('textarea[name="message"]')).toHaveValue(draft.message);
    await expect(form.locator('input[name="privacyAccepted"]')).toBeChecked();
}

async function submit(page: Page, form: Locator, serviceCode: ServiceCode) {
    const request = page.waitForRequest((req) => req.url().endsWith("/api/leads") && req.method() === "POST");
    const response = page.waitForResponse((res) => res.url().endsWith("/api/leads") && res.request().method() === "POST");
    await form.locator('button[type="submit"]').click();
    const payload = (await request).postDataJSON();
    expect(payload).toMatchObject({ name: draft.name, email: draft.email, serviceCode, language: locale, privacyAccepted: true });
    expect(payload.message).toContain(draft.message);
    expect(payload).not.toHaveProperty("project");
    expect(payload).not.toHaveProperty("projectType");
    expect((await response).status()).toBe(201);
    await expect(form.getByRole("status")).toHaveText(getDictionary(locale).contact.success);
}

async function followContactLink(page: Page, mobile: boolean, href: string) {
    await page.evaluate(({ href, mobile }) => {
        if (mobile) {
            const link = document.createElement("a");
            link.href = href;
            document.body.append(link);
            link.click();
            link.remove();
        } else {
            // Drive the installed Next router the same way a client Link does.
            const next = (window as Window & { next?: { router?: { push: (href: string) => void } } }).next;
            if (!next?.router) throw new Error("Next router is unavailable");
            next.router.push(href);
        }
    }, { href, mobile });
}

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => sessionStorage.setItem("pixardia:mobile-intro:complete", "1"));
    await page.route("**/api/leads", (route) => route.fulfill({ status: 201, json: { ok: true } }));
});

for (const [query, serviceCode, category] of [
    ["service=business-website", "BUSINESS_WEBSITE", "web"],
    ["service=LANDING_PAGE", "LANDING_PAGE", "web"],
    ["service=web-application", "WEB_APPLICATION", "apps"],
    ["service=ecommerce", "ECOMMERCE", "web"],
    ["service=WEBSITE_REDESIGN", "WEBSITE_REDESIGN", "web"],
    ["service=ui-ux-design", "UI_UX_DESIGN", "other"],
    ["service=ai-automation&project=synapse-ai-workspace", "AI_AUTOMATION", "automation"],
    ["service=maintenance-support", "MAINTENANCE_SUPPORT", "other"],
    ["service=experiences&project=nordmarkt-commerce", "BUSINESS_WEBSITE", "other"],
    ["project=nordmarkt-commerce", "ECOMMERCE", "web"],
    ["project=moneta-finance-analytics", "WEB_APPLICATION", "apps"],
    ["project=synapse-ai-workspace", "WEB_APPLICATION", "apps"],
    ["project=pixardia-digital-studio", "BUSINESS_WEBSITE", "web"],
    ["service=&service=ai-automation&project=nordmarkt-commerce&project=synapse-ai-workspace", "ECOMMERCE", "web"],
] as const) {
    test(`prefills and submits ${query}`, async ({ page }, testInfo) => {
        const mobile = testInfo.project.name === "chromium-mobile";
        await page.goto(contactPath(mobile, query));
        const form = contactForm(page);
        await expectSelection(form, mobile, serviceCode, category);
        await fillDraft(form);
        await submit(page, form, serviceCode);
    });
}

test("retains the draft and resets only the override when project context changes", async ({ page }, testInfo) => {
    const mobile = testInfo.project.name === "chromium-mobile";
    await page.goto(contactPath(mobile, "project=moneta-finance-analytics"));
    const form = contactForm(page);
    await expectSelection(form, mobile, "WEB_APPLICATION", "apps");
    await fillDraft(form);
    if (mobile) await radio(form, "automation").check();
    else await form.locator('select[name="serviceCode"]').selectOption("AI_AUTOMATION");

    const sameContext = "project=moneta-finance-analytics&unrelated=changed";
    if (mobile) {
        await page.evaluate((query) => window.history.replaceState(null, "", `?${query}#contact`), sameContext);
    } else {
        await followContactLink(page, mobile, contactPath(mobile, sameContext));
    }
    await expect(page).toHaveURL(/unrelated=changed/);
    await expectSelection(form, mobile, "AI_AUTOMATION", "automation");

    await followContactLink(page, mobile, "/de/contact?project=synapse-ai-workspace");
    await expect(page).toHaveURL(/project=synapse-ai-workspace/);
    await expectSelection(form, mobile, "WEB_APPLICATION", "apps");
    await expectDraft(form);
    await submit(page, form, "WEB_APPLICATION");

    if (mobile) await radio(form, "automation").check();
    else await form.locator('select[name="serviceCode"]').selectOption("AI_AUTOMATION");
    await fillDraft(form);
    await submit(page, form, "AI_AUTOMATION");
});

test("mobile preserves the exact prefill after switching radio categories and returning", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-mobile", "Mobile radio selection");
    await page.goto(contactPath(true, "service=maintenance-support"));
    const form = contactForm(page);
    await radio(form, "other").check();
    await radio(form, "automation").check();
    await radio(form, "other").check();
    await fillDraft(form);
    await submit(page, form, "MAINTENANCE_SUPPORT");
});

test("mobile reacts to query removal outside Contact and to browser back and forward", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-mobile", "Mobile section navigation");
    await page.goto(contactPath(true, "service=ai-automation"));
    const form = contactForm(page);
    await expectSelection(form, true, "AI_AUTOMATION", "automation");
    await fillDraft(form);

    // Keep the original history entry so the section navigation can replace the new one.
    await page.evaluate(() => window.history.pushState(null, "", location.href));
    await followContactLink(page, true, "/de/services");
    await expect(page).toHaveURL(/\/mobile-preview\/de#neural$/);
    await expectSelection(form, true, "BUSINESS_WEBSITE", "web");
    await page.goBack();
    await expectSelection(form, true, "AI_AUTOMATION", "automation");
    await page.goForward();
    await expectSelection(form, true, "BUSINESS_WEBSITE", "web");
    await expectDraft(form);

    await followContactLink(page, true, "/de/contact?service=&service=ai-automation&project=nordmarkt-commerce");
    await expect(page).toHaveURL(/\/mobile-preview\/de\?service=&service=ai-automation&project=nordmarkt-commerce#contact$/);
    await expectSelection(form, true, "ECOMMERCE", "web");
    await submit(page, form, "ECOMMERCE");
});
