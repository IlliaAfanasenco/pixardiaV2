import {
    readFileSync,
} from "node:fs";

import {
    describe,
    expect,
    it,
} from "vitest";

function read(path: string): string {
    return readFileSync(path, "utf8");
}

describe("project modal gallery contract", () => {
    const gallery = read(
        "features/projects/ProjectModalGallery.tsx",
    );

    const caseStudy = read(
        "features/projects/ProjectCaseStudy.tsx",
    );

    const modalStyles = read(
        "features/projects/ProjectModalCaseStudy.module.css",
    );

    it("supports multiple images without breaking the existing media fields", () => {
        const projectTypes = read(
            "types/services.ts",
        );

        expect(projectTypes).toContain(
            "coverImage: ProjectMediaAsset | null",
        );

        expect(projectTypes).toContain(
            "images: readonly ProjectMediaAsset[]",
        );

        expect(caseStudy).toContain(
            "...(project.coverImage",
        );

        expect(caseStudy).toContain(
            "...project.images",
        );
    });

    it("only exposes controls when multiple images exist", () => {
        expect(gallery).toContain(
            "media.length > 1",
        );

        expect(gallery).toContain(
            "{hasNavigation ? (",
        );

        expect(gallery).toContain(
            'aria-label={t("Show previous project image")}',
        );

        expect(gallery).toContain(
            'aria-label={t("Show next project image")}',
        );
    });

    it("supports keyboard, swipe, reset and reduced motion", () => {
        expect(gallery).toContain(
            'event.key === "ArrowLeft"',
        );

        expect(gallery).toContain(
            'event.key === "ArrowRight"',
        );

        expect(gallery).toContain(
            "handleTouchStart",
        );

        expect(gallery).toContain(
            "handleTouchEnd",
        );

        expect(gallery).toContain(
            "prefers-reduced-motion: reduce",
        );

        expect(caseStudy).toContain(
            "key={project.slug}",
        );
    });

    it("keeps desktop panels scroll-free and height-aware", () => {
        expect(modalStyles).toContain(
            "height: 100dvh",
        );

        expect(modalStyles).toContain(
            "overflow: visible !important",
        );

        expect(modalStyles).toContain(
            "max-height: 900px",
        );

        expect(modalStyles).toContain(
            "max-height: 760px",
        );

        const panelRules = [...modalStyles.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
            .filter(([, selectors]) => selectors.split(",").some((selector) =>
                /\.(?:leftPanel|rightPanel|productPanel)(?:\.[\w-]+)*$/.test(selector.trim()),
            ));
        expect(panelRules.length).toBeGreaterThan(0);
        for (const [, , declarations] of panelRules) {
            expect(declarations).not.toMatch(/(?:transform\s*:[^;]*\bscale\w*\(|\bscale\s*:)/);
        }
    });

    it("keeps technology labels display-only and out of the tab order", () => {
        expect(caseStudy).toContain(
            '"--case-accent": accentColor',
        );

        expect(caseStudy).not.toContain(
            "hover:border-[var(--case-accent)]",
        );

        expect(caseStudy).not.toContain(
            "focus-visible:text-[var(--case-accent)]",
        );

        expect(caseStudy).not.toContain(
            "tabIndex={0}",
        );

        expect(caseStudy).not.toContain(
            "index === 4",
        );
    });
});
