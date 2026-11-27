import { routeLocale } from "@/i18n/server";
import { translator } from "@/i18n/getDictionary";
import { localized } from "@/i18n/localized";
import { publicPath } from "@/i18n/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import ArchiveSystemPreview from "@/components/archive/ArchiveSystemPreview";
import { getArchivePreviewVariant } from "@/components/archive/archive-projects";
import TechnologyIcon from "@/components/archive/TechnologyIcon";
import type { Project } from "@/types/services";

import {
    projects,
    projectTypeLabels,
    projectStatusLabels,
} from "@/content/projects";
import {
    createPageMetadata,
} from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const locale = await routeLocale(params);
    const t = translator(locale);
    return createPageMetadata({
        title: t("Selected Digital Work"),
        description:
            t("Explore digital products shaped by Pixardia through strategy, distinctive design and reliable engineering."),
        path: "/projects",
    
        locale,
    });
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
    const locale = await routeLocale(params);
    const t = translator(locale);
    return (
        <section
            className="container-custom py-12 sm:py-16"
            data-project-catalog=""
            aria-labelledby="projects-page-title"
        >
            <h1
                id="projects-page-title"
                className="text-4xl font-black uppercase tracking-tight text-[#1E1E1E]"
            >
                {t("Project Archive")}</h1>

            <div className="mt-10">
                <h2 className="text-2xl font-bold uppercase tracking-tight text-[#1E1E1E]">
                    {t("Selected digital work")}</h2>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                    {projects.map((project: Project) => {
                        const variant = getArchivePreviewVariant(project.slug);
                        return (
                            <article key={project.slug} className="catalog-card border-t border-[#1e1e1e] pt-5">
                                {variant && (
                                    <div className="catalog-preview hidden md:block">
                                        <ArchiveSystemPreview
                                            projectId={project.caseStudy.identifier}
                                            variant={variant}
                                            technologies={project.technologies}
                                            locale={locale}
                                            coverImage={project.archivePreview?.image ?? project.caseStudy.gallery?.[0]?.media ?? project.coverImage}
                                            showDetails={false}
                                        />
                                    </div>
                                )}

                                <div className="catalog-card-copy">
                                    <p className="text-sm font-bold uppercase tracking-[0.08em] text-[#777777]">
                                        {localized(projectTypeLabels[project.type], locale)}
                                    </p>

                                    <h3 className="mt-2 text-2xl font-black uppercase tracking-tight text-[#1e1e1e]">
                                        {project.title}
                                    </h3>

                                    <p className="mt-3 max-w-xl">
                                        {localized(project.summary, locale)}
                                    </p>

                                    <dl className="catalog-facts hidden md:grid">
                                        <div>
                                            <dt>{t("Status")}</dt>
                                            <dd>{localized(projectStatusLabels[project.status], locale)}</dd>
                                        </div>
                                        <div>
                                            <dt>{t("Stack")}</dt>
                                            <dd>
                                                <ul className="flex flex-wrap gap-2" aria-label={t("Stack")}>
                                                    {project.technologies.map((technology) => (
                                                        <li key={technology} className="flex items-center gap-1.5">
                                                            <TechnologyIcon name={technology} />
                                                            <span>{technology}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </dd>
                                        </div>
                                    </dl>

                                    <Link
                                        id={`project-modal-trigger-${project.slug}`}
                                        href={publicPath(locale, `/projects/${project.slug}`)}
                                        scroll={false}
                                        aria-haspopup="dialog"
                                        aria-label={t("Open {title} case study", { title: project.title })}
                                        className="catalog-link mt-4 inline-flex font-bold underline underline-offset-4"
                                    >
                                        {t("Explore case")}
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
