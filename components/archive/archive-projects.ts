import { getFeaturedProjects } from "@/content/projects";
import type { Project } from "@/types/services";

export type ArchivePreviewVariant = "pixardia" | "nexus" | "nordmarkt" | "coreflow";
export type ArchiveProject = { project: Project; variant: ArchivePreviewVariant };

const previewBySlug: Readonly<Record<string, ArchivePreviewVariant | undefined>> = {
    "pixardia-digital-studio": "pixardia",
    "moneta-finance-analytics": "nexus",
    "nordmarkt-commerce": "nordmarkt",
    "synapse-ai-workspace": "coreflow",
};

export function getArchivePreviewVariant(slug: string): ArchivePreviewVariant | undefined {
    return previewBySlug[slug];
}

export function getArchiveProjects(): ArchiveProject[] {
    return getFeaturedProjects().map((project) => {
        const variant = getArchivePreviewVariant(project.slug);
        if (!variant) throw new Error(`Missing archive preview for ${project.slug}`);
        return { project, variant };
    });
}
