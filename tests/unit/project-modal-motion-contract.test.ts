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

describe("project modal motion contract", () => {
    const modal = read(
        "features/projects/ProjectModal.tsx",
    );

    const motion = read(
        "lib/motion/tokens.ts",
    );

    const caseStudy = read(
        "features/projects/ProjectCaseStudy.tsx",
    );

    it("uses GSAP curtain motion before history navigation", () => {
        expect(modal).toContain(
            'data-project-modal-panel="left"',
        );
        expect(modal).toContain(
            'data-project-modal-panel="right"',
        );
        expect(modal).toContain("xPercent: -104");
        expect(modal).toContain("xPercent: 104");
        expect(modal).toContain("openingTimelineRef");
        expect(modal).toContain("closingTimelineRef");
        expect(modal).not.toContain(
            "setTimeout(\n            () => router.back()",
        );
        expect(modal).toContain("router.back()");
        expect(modal).not.toContain("router.replace(");
        expect(modal).toMatch(/if \(closingRef.current\) \{\s*return;\s*\}\s*closingRef.current = true;/);
    });

    it("uses a narrow fixed center rail so the two panels read as curtains", () => {
        expect(caseStudy).toContain(
            "md:grid-cols-[minmax(0,1fr)_clamp(132px,8.5vw,180px)_minmax(0,1fr)]",
        );
    });

    it("hard-locks cinematic scrolling while the modal is open", () => {
        expect(modal).toContain(
            'new Event("pixardia:project-modal-lock")',
        );
        expect(modal).toContain(
            'new Event("pixardia:project-modal-unlock")',
        );
        expect(modal).toContain(
            'body.style.position = "fixed"',
        );
        expect(modal).toContain(
            'root.style.overflow = "hidden"',
        );
        expect(modal).toContain(
            'body.style.overscrollBehavior = "none"',
        );
        expect(modal).toContain(
            'document.addEventListener(\n                "wheel",\n                preventDesktopScroll',
        );
        expect(modal).toContain(
            'document.addEventListener(\n                "touchmove",\n                preventDesktopScroll',
        );
        expect(modal).toContain(
            'window.scrollTo({ top: scrollY, left: scrollX, behavior: "instant" })',
        );
    });

    it("keeps the background locked until modal cleanup", () => {
        expect(modal).toMatch(/if \(!preserveCinematicScroll\) \{\s*body.style.position = "fixed"/);
        expect(modal).toMatch(/return \(\) => \{\s*openingTimelineRef.current\?\.kill\(\);\s*closingTimelineRef.current\?\.kill\(\);\s*releaseEnvironment\(\);/);
        expect(modal.match(/releaseEnvironment\(\);/g)).toHaveLength(1);
        expect(modal).toContain('state.element.removeAttribute(');
        expect(modal).toContain('focusTarget.focus({ preventScroll: true })');
    });

    it("keeps reduced motion and accessibility behavior", () => {
        expect(modal).toContain(
            "prefers-reduced-motion: reduce",
        );
        expect(modal).toContain(
            'setAttribute("inert", "")',
        );
        expect(modal).toContain(
            'event.key === "Escape"',
        );
        expect(modal).toContain(
            "getFocusableElements",
        );
    });

    it("centralizes motion timing and easing", () => {
        expect(motion).toContain("curtainIn");
        expect(motion).toContain("curtainOut");
        expect(motion).toContain("curtainIn: 0.64");
        expect(modal).toContain("motionTokens");
    });
});
