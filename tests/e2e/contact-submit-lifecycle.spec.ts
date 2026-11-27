import { expect, test, type Locator, type Page } from "@playwright/test";
import { getDictionary, translator } from "../../i18n/getDictionary";
import type { LeadInput } from "../../lib/validators/lead";

const locale = "de";
const copy = getDictionary(locale).contact;
const t = translator(locale);
const nordmarkt = "nordmarkt-commerce";
const moneta = "moneta-finance-analytics";
type Project = typeof nordmarkt | typeof moneta;
const originalDraft = {
    name: "Contact Tester",
    email: "original@example.invalid",
    message: "Please review the requirements for the original project.",
    privacyAccepted: true,
};
const editedDraft = {
    name: "Updated Tester",
    email: "updated@example.invalid",
    message: "Please review the revised requirements for this project.",
    privacyAccepted: false,
};
const success = { status: 201, json: { ok: true } };
const failure = {
    status: 422,
    json: { ok: false, error: "validation_failed", fields: { email: ["Invalid email"] } },
};

function field(form: Locator, name: string) {
    return form.locator(`[name="${name}"]`);
}

async function writeDraft(form: Locator, draft = originalDraft) {
    await field(form, "name").fill(draft.name);
    await field(form, "email").fill(draft.email);
    await field(form, "message").fill(draft.message);
    await field(form, "privacyAccepted").setChecked(draft.privacyAccepted);
}

async function expectDraft(form: Locator, draft = originalDraft) {
    await expect(field(form, "name")).toHaveValue(draft.name);
    await expect(field(form, "email")).toHaveValue(draft.email);
    await expect(field(form, "message")).toHaveValue(draft.message);
    await expect(field(form, "privacyAccepted")).toBeChecked({ checked: draft.privacyAccepted });
}

async function deferredLead(page: Page) {
    const posts: LeadInput[] = [];
    let finish!: (response: typeof success | typeof failure) => void;
    const response = new Promise<typeof success | typeof failure>((resolve) => { finish = resolve; });
    await page.route("**/api/leads", async (route) => {
        if (route.request().method() !== "POST") {
            await route.abort();
            return;
        }
        posts.push(route.request().postDataJSON());
        await route.fulfill(posts.length === 1 ? await response : success);
    });
    return { posts, finish };
}

async function followMobileProjectContact(page: Page, project: Project) {
    const archive = page.locator('[data-mobile-section="archive"]');
    const trigger = archive.locator(`#project-modal-trigger-${project}`);
    while (await trigger.count() === 0) {
        await archive.getByRole("button", { name: t("Show more"), exact: true }).click();
    }
    await trigger.click();
    const dialog = page.locator("dialog[data-mobile-project-modal]");
    await expect(dialog.locator("[data-mobile-project-content]")).toHaveAttribute("data-project-slug", project);
    const cta = dialog.locator("a[data-project-commercial-cta]");
    await expect(cta).toHaveAttribute("href", `/${locale}/contact?project=${project}`);
    await cta.click();
    await expect(dialog).toHaveCount(0);
}

async function openContact(page: Page, mobile: boolean) {
    const base = mobile ? `/mobile-preview/${locale}` : `/${locale}/contact`;
    // The Desktop header Link opens Contact without a project. Mobile has real project CTAs.
    const initialProject: Project = mobile ? moneta : nordmarkt;
    const nextProject: Project | null = mobile ? nordmarkt : null;
    function contactPath(project: Project | null) {
        return `${base}${project ? `?project=${project}` : ""}${mobile ? "#contact" : ""}`;
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => sessionStorage.setItem("pixardia:mobile-intro:complete", "1"));
    const lead = await deferredLead(page);
    await page.goto(contactPath(initialProject));
    const form = page.locator("#contact form");
    const button = form.locator('button[type="submit"]');
    const radio = (value: string) => form.locator(`input[name="projectType"][value="${value}"]`);

    async function expectProject(project: Project | null) {
        if (mobile) {
            await expect(radio(project === moneta ? "apps" : "web")).toBeChecked();
        } else {
            await expect(field(form, "serviceCode")).toHaveValue(project === nordmarkt ? "ECOMMERCE" : "BUSINESS_WEBSITE");
        }
    }

    async function navigate(project: Project | null) {
        const mountedForm = await form.elementHandle();
        if (!mountedForm) throw new Error("Contact form is missing before navigation");
        try {
            if (mobile) {
                if (!project) throw new Error("Mobile project navigation requires a project CTA");
                await followMobileProjectContact(page, project);
            } else if (project === null) {
                const contactLink = page.locator("[data-site-header]")
                    .getByRole("link", { name: t("start project"), exact: true });
                await expect(contactLink).toHaveAttribute("href", base);
                await contactLink.click();
            } else {
                await page.goBack();
            }
            await expect(page).toHaveURL((url) => url.pathname + url.search + url.hash === contactPath(project));
            await expectProject(project);
            expect(await mountedForm.evaluate((node) => node === document.querySelector("#contact form"))).toBe(true);
        } finally {
            await mountedForm.dispose();
        }
    }

    async function overrideService() {
        if (mobile) await radio("automation").check();
        else await field(form, "serviceCode").selectOption("AI_AUTOMATION");
    }

    async function expectOverride() {
        if (mobile) await expect(radio("automation")).toBeChecked();
        else await expect(field(form, "serviceCode")).toHaveValue("AI_AUTOMATION");
    }

    await expectProject(initialProject);
    await writeDraft(form);
    return { ...lead, form, button, initialProject, nextProject, navigate, expectProject, overrideService, expectOverride };
}

async function expectNoFeedback(form: Locator) {
    await expect(form.getByRole("status")).toHaveCount(0);
    await expect(form.getByRole("alert")).toHaveCount(0);
}

test("same-turn double submit sends one POST and ordinary success resets the form", async ({ page }, info) => {
    const mobile = info.project.name === "chromium-mobile";
    const contact = await openContact(page, mobile);
    await contact.overrideService();
    // Bypass the button to exercise the handler before React can commit disabled state.
    await contact.form.evaluate((form: HTMLFormElement) => {
        form.requestSubmit();
        form.requestSubmit();
    });
    await expect.poll(() => contact.posts.length).toBe(1);
    await expect(contact.button).toHaveAttribute("aria-busy", "true");
    await expect(contact.button).toBeDisabled();
    if (mobile) {
        await expect(field(contact.form, "name")).toBeDisabled();
        await expect(field(contact.form, "email")).toBeDisabled();
        await expect(field(contact.form, "message")).toBeDisabled();
        await expect(field(contact.form, "privacyAccepted")).toBeDisabled();
        await expect(contact.form.getByRole("radio").first()).toBeDisabled();
    }
    contact.finish(success);
    await expect(contact.form.getByRole("status")).toHaveText(copy.success);
    await expect(contact.button).toBeEnabled();
    expect(contact.posts).toHaveLength(1);
    expect(contact.posts[0]).toMatchObject({
        name: originalDraft.name, email: originalDraft.email, privacyAccepted: true, serviceCode: "AI_AUTOMATION",
    });
    expect(contact.posts[0].message).toContain(originalDraft.message);
    await expectDraft(contact.form, { name: "", email: "", message: "", privacyAccepted: false });
    await contact.expectProject(contact.initialProject);
});

for (const name of ["name", "email", "message", "privacyAccepted", "serviceCode"] as const) {
    test(`Desktop invalidates pending success after editing only ${name}`, async ({ page }, info) => {
        test.skip(info.project.name === "chromium-mobile", "Desktop fields are editable during submission");
        const contact = await openContact(page, false);
        await contact.button.click();
        await expect.poll(() => contact.posts.length).toBe(1);
        await expect(contact.button).toHaveAttribute("aria-busy", "true");

        const expectedDraft = { ...originalDraft };
        if (name === "serviceCode") {
            await contact.overrideService();
        } else if (name === "privacyAccepted") {
            await field(contact.form, name).uncheck();
            expectedDraft[name] = false;
        } else {
            await field(contact.form, name).fill(editedDraft[name]);
            expectedDraft[name] = editedDraft[name];
        }
        await expect(contact.button).toHaveAttribute("aria-busy", "false");
        await expect(contact.button).toBeDisabled();

        contact.finish(success);
        await expect(contact.button).toBeEnabled();
        await expectNoFeedback(contact.form);
        await expectDraft(contact.form, expectedDraft);
        if (name === "serviceCode") await contact.expectOverride();
        else await contact.expectProject(contact.initialProject);
        expect(contact.posts).toHaveLength(1);
    });
}

for (const [outcome, response] of [["success", success], ["error", failure]] as const) {
    test(`Desktop preserves edits and blocks resubmission before a late ${outcome}`, async ({ page }, info) => {
        test.skip(info.project.name === "chromium-mobile", "Desktop fields are editable during submission");
        const contact = await openContact(page, false);
        await contact.button.click();
        await expect.poll(() => contact.posts.length).toBe(1);

        await writeDraft(contact.form, editedDraft);
        await contact.overrideService();
        await expect(contact.button).toHaveAttribute("aria-busy", "false");
        // Keep the edited draft valid for the forced submit attempt, then change consent again.
        await field(contact.form, "privacyAccepted").check();
        await contact.form.evaluate((form: HTMLFormElement) => form.requestSubmit());
        await field(contact.form, "privacyAccepted").uncheck();

        contact.finish(response);
        await expect(contact.button).toBeEnabled();
        await expectNoFeedback(contact.form);
        await expectDraft(contact.form, editedDraft);
        await contact.expectOverride();
        expect(contact.posts).toEqual([expect.objectContaining({
            ...originalDraft, serviceCode: "ECOMMERCE",
        })]);

        await field(contact.form, "privacyAccepted").check();
        await contact.button.click();
        await expect(contact.form.getByRole("status")).toHaveText(copy.success);
        expect(contact.posts[1]).toMatchObject({
            ...editedDraft, privacyAccepted: true, serviceCode: "AI_AUTOMATION",
        });
    });

    test(`project context alone invalidates pending ${outcome} and keeps the POST locked`, async ({ page }, info) => {
        const contact = await openContact(page, info.project.name === "chromium-mobile");
        await contact.button.click();
        await expect.poll(() => contact.posts.length).toBe(1);
        await contact.navigate(contact.nextProject);

        await expect(contact.button).toHaveAttribute("aria-busy", "false");
        await expect(contact.button).toBeDisabled();
        await expectDraft(contact.form);
        await contact.form.evaluate((form: HTMLFormElement) => form.requestSubmit());

        contact.finish(response);
        await expect(contact.button).toBeEnabled();
        await expectNoFeedback(contact.form);
        await expectDraft(contact.form);
        await contact.expectProject(contact.nextProject);
        expect(contact.posts).toHaveLength(1);
    });

    test(`context change clears settled ${outcome} feedback`, async ({ page }, info) => {
        const contact = await openContact(page, info.project.name === "chromium-mobile");
        await contact.button.click();
        await expect.poll(() => contact.posts.length).toBe(1);
        contact.finish(response);

        if (outcome === "success") {
            await expect(contact.form.getByRole("status")).toHaveText(copy.success);
        } else {
            await expect(contact.form.getByText(copy.error, { exact: true })).toBeVisible();
            await expect(field(contact.form, "email")).toHaveAttribute("aria-invalid", "true");
        }
        await contact.navigate(contact.nextProject);
        await expectNoFeedback(contact.form);
        if (outcome === "error") await expectDraft(contact.form);
    });
}

test("A to B to A invalidates the original request without draft edits", async ({ page }, info) => {
    const contact = await openContact(page, info.project.name === "chromium-mobile");
    await contact.button.click();
    await expect.poll(() => contact.posts.length).toBe(1);
    await contact.navigate(contact.nextProject);
    await contact.navigate(contact.initialProject);
    await expect(contact.button).toBeDisabled();

    contact.finish(success);
    await expect(contact.button).toBeEnabled();
    await expectNoFeedback(contact.form);
    await expectDraft(contact.form);
    await contact.expectProject(contact.initialProject);
    expect(contact.posts).toHaveLength(1);
});

test("old success cannot reset a new service override after A to B to A", async ({ page }, info) => {
    const contact = await openContact(page, info.project.name === "chromium-mobile");
    await contact.button.click();
    await expect.poll(() => contact.posts.length).toBe(1);
    await contact.navigate(contact.nextProject);
    await contact.navigate(contact.initialProject);

    await contact.overrideService();
    await contact.expectOverride();
    await expect(contact.button).toBeDisabled();
    contact.finish(success);
    await expect(contact.button).toBeEnabled();
    await expectNoFeedback(contact.form);
    await expectDraft(contact.form);
    await contact.expectOverride();
    expect(contact.posts).toHaveLength(1);
});
