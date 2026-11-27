import { describe, expect, it, vi } from "vitest";
import {
    contactContextKey,
    readContactQuery,
    resolveContactPrefill,
    selectMobileCategory,
    type ContactQuery,
    type MobileProjectCategory,
} from "@/features/contact/contactPrefill";
import { contactPrefillCatalog } from "@/features/contact/contactPrefillCatalog.server";
import type { ServiceCode } from "@/types/services";

vi.mock("server-only", () => ({}));

const catalog = contactPrefillCatalog;

describe("Contact Prefill", () => {
    it.each([
        ["BUSINESS_WEBSITE", "business-website", "web"],
        ["LANDING_PAGE", "landing-page", "web"],
        ["WEB_APPLICATION", "web-application", "apps"],
        ["ECOMMERCE", "ecommerce", "web"],
        ["WEBSITE_REDESIGN", "website-redesign", "web"],
        ["UI_UX_DESIGN", "ui-ux-design", "other"],
        ["AI_AUTOMATION", "ai-automation", "automation"],
        ["MAINTENANCE_SUPPORT", "maintenance-support", "other"],
    ] as const)("resolves exact code %s and canonical slug %s", (serviceCode, slug, mobileCategory) => {
        for (const service of [serviceCode, slug]) {
            expect(resolveContactPrefill({ service, project: "moneta-finance-analytics" }, catalog))
                .toEqual({ serviceCode, mobileCategory });
        }
    });

    it.each([
        ["web", "BUSINESS_WEBSITE", "web"],
        ["apps", "WEB_APPLICATION", "apps"],
        ["automation", "AI_AUTOMATION", "automation"],
        ["other", "BUSINESS_WEBSITE", "other"],
        ["experiences", "BUSINESS_WEBSITE", "other"],
    ] as const)("preserves alias %s over project fallback", (service, serviceCode, mobileCategory) => {
        expect(resolveContactPrefill({ service, project: "nordmarkt-commerce" }, catalog))
            .toEqual({ serviceCode, mobileCategory });
    });

    it.each([
        ["nordmarkt-commerce", "ECOMMERCE", "web"],
        ["moneta-finance-analytics", "WEB_APPLICATION", "apps"],
        ["synapse-ai-workspace", "WEB_APPLICATION", "apps"],
        ["pixardia-digital-studio", "BUSINESS_WEBSITE", "web"],
    ] as const)("uses the primary service for %s", (project, serviceCode, mobileCategory) => {
        expect(resolveContactPrefill({ project }, catalog)).toEqual({ serviceCode, mobileCategory });
        expect(resolveContactPrefill({ service: "unknown", project }, catalog)).toEqual({ serviceCode, mobileCategory });
    });

    it.each([
        ["", {}, "BUSINESS_WEBSITE", "web"],
        ["service=unknown&project=unknown", { service: "unknown", project: "unknown" }, "BUSINESS_WEBSITE", "web"],
        ["service=Web-Application&project=NORDMARKT-COMMERCE",
            { service: "Web-Application", project: "NORDMARKT-COMMERCE" }, "BUSINESS_WEBSITE", "web"],
        ["service=constructor&project=toString", { service: "constructor", project: "toString" }, "BUSINESS_WEBSITE", "web"],
        ["service=web-application&service=ai-automation&project=nordmarkt-commerce",
            { service: ["web-application", "ai-automation"], project: "nordmarkt-commerce" }, "WEB_APPLICATION", "apps"],
        ["service=unknown&service=web-application&project=nordmarkt-commerce",
            { service: ["unknown", "web-application"], project: "nordmarkt-commerce" }, "ECOMMERCE", "web"],
        ["service=&service=ai-automation&project=moneta-finance-analytics",
            { service: ["", "ai-automation"], project: "moneta-finance-analytics" }, "WEB_APPLICATION", "apps"],
        ["project=nordmarkt-commerce&project=moneta-finance-analytics",
            { project: ["nordmarkt-commerce", "moneta-finance-analytics"] }, "ECOMMERCE", "web"],
        ["project=unknown&project=nordmarkt-commerce", { project: ["unknown", "nordmarkt-commerce"] }, "BUSINESS_WEBSITE", "web"],
        ["project=&project=nordmarkt-commerce", { project: ["", "nordmarkt-commerce"] }, "BUSINESS_WEBSITE", "web"],
    ] satisfies readonly [string, ContactQuery, ServiceCode, MobileProjectCategory][])(
        "resolves Desktop and Mobile consistently for query %j",
        (search, desktop, serviceCode, mobileCategory) => {
            const mobile = readContactQuery(new URLSearchParams(search));
            const expected = { serviceCode, mobileCategory };
            expect(resolveContactPrefill(desktop, catalog)).toEqual(expected);
            expect(resolveContactPrefill(mobile, catalog)).toEqual(expected);
            expect(contactContextKey(mobile)).toBe(contactContextKey(desktop));
        },
    );

    it("keys overrides on the first service and project, independently of resolution", () => {
        const moneta = { service: "apps", project: "moneta-finance-analytics" };
        const synapse = { ...moneta, project: "synapse-ai-workspace" };
        expect(resolveContactPrefill(moneta, catalog)).toEqual(resolveContactPrefill(synapse, catalog));
        expect(contactContextKey(moneta)).not.toBe(contactContextKey(synapse));
        expect(contactContextKey(readContactQuery(new URLSearchParams(
            "service=apps&service=web&unrelated=1&project=moneta-finance-analytics",
        )))).toBe(contactContextKey(moneta));
    });

    it.each(["ECOMMERCE", "UI_UX_DESIGN", "MAINTENANCE_SUPPORT"] as const)(
        "preserves exact %s when selecting its starting category",
        (service) => {
            const prefill = resolveContactPrefill({ service }, catalog);
            const otherCategory = prefill.mobileCategory === "web" ? "other" : "web";
            expect(selectMobileCategory(prefill, otherCategory)).toEqual({
                mobileCategory: otherCategory,
                serviceCode: "BUSINESS_WEBSITE",
            });
            expect(selectMobileCategory(prefill, prefill.mobileCategory)).toEqual(prefill);
        },
    );
});
