import { serviceCodes, type ServiceCode } from "@/types/services";

export const mobileProjectCategories = ["web", "apps", "automation", "other"] as const;
export type MobileProjectCategory = (typeof mobileProjectCategories)[number];

export type ContactPrefill = {
    serviceCode: ServiceCode;
    mobileCategory: MobileProjectCategory;
};

export type ContactPrefillCatalog = {
    services: Readonly<Record<string, ServiceCode | undefined>>;
    projects: Readonly<Record<string, ServiceCode | undefined>>;
};

type QueryValue = string | readonly string[] | undefined;
export type ContactQuery = { service?: QueryValue; project?: QueryValue };
export const contactQueryChangeEvent = "pixardia:contact-query-change";

const mobileCategoryByService = {
    BUSINESS_WEBSITE: "web",
    LANDING_PAGE: "web",
    WEB_APPLICATION: "apps",
    ECOMMERCE: "web",
    WEBSITE_REDESIGN: "web",
    UI_UX_DESIGN: "other",
    AI_AUTOMATION: "automation",
    MAINTENANCE_SUPPORT: "other",
} satisfies Record<ServiceCode, MobileProjectCategory>;

const defaultServiceByCategory = {
    web: "BUSINESS_WEBSITE",
    apps: "WEB_APPLICATION",
    automation: "AI_AUTOMATION",
    other: "BUSINESS_WEBSITE",
} satisfies Record<MobileProjectCategory, ServiceCode>;

export const defaultContactPrefill: ContactPrefill = {
    serviceCode: defaultServiceByCategory.web,
    mobileCategory: "web",
};

export function isServiceCode(value: unknown): value is ServiceCode {
    return serviceCodes.some((code) => code === value);
}

export function readContactQuery(params: URLSearchParams): ContactQuery {
    return { service: params.getAll("service"), project: params.getAll("project") };
}

function first(value: QueryValue): string | undefined {
    return typeof value === "string" ? value : value?.[0];
}

export function contactContextKey(query: ContactQuery): string {
    return JSON.stringify([first(query.service), first(query.project)]);
}

function lookup(catalog: ContactPrefillCatalog["services"], slug: string | undefined) {
    return slug && Object.hasOwn(catalog, slug) ? catalog[slug] : undefined;
}

export function resolveContactPrefill(query: ContactQuery, catalog: ContactPrefillCatalog): ContactPrefill {
    const service = first(query.service);
    const exactCode = isServiceCode(service) ? service : lookup(catalog.services, service);
    if (exactCode) return { serviceCode: exactCode, mobileCategory: mobileCategoryByService[exactCode] };

    const alias = service === "experiences" ? "other" : mobileProjectCategories.find((category) => category === service);
    if (alias) return { serviceCode: defaultServiceByCategory[alias], mobileCategory: alias };

    const projectCode = lookup(catalog.projects, first(query.project));
    return projectCode
        ? { serviceCode: projectCode, mobileCategory: mobileCategoryByService[projectCode] }
        : defaultContactPrefill;
}

export function selectMobileCategory(prefill: ContactPrefill, category: MobileProjectCategory): ContactPrefill {
    return category === prefill.mobileCategory
        ? prefill
        : { serviceCode: defaultServiceByCategory[category], mobileCategory: category };
}
