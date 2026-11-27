import "server-only";

import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { isServiceCode, type ContactPrefillCatalog } from "./contactPrefill";
import type { ServiceCode } from "@/types/services";

const projectServices: Record<string, ServiceCode> = {};
for (const project of projects) {
    const primaryService: unknown = project.serviceCodes[0];
    if (isServiceCode(primaryService)) {
        projectServices[project.slug] = primaryService;
    }
}

export const contactPrefillCatalog = {
    services: Object.fromEntries(services.map(({ slug, code }) => [slug, code])),
    projects: projectServices,
} satisfies ContactPrefillCatalog;
