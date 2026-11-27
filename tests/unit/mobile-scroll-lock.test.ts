import { describe, expect, it } from "vitest";
import { lockMobileScroll } from "@/components/mobile/scrollLock";

function createStyle() {
    const properties = new Map<string, { value: string; priority: string }>();
    const affected = (property: string) => property === "overflow" ? ["overflow-x", "overflow-y"] : [property];

    return {
        getPropertyValue: (property: string) => properties.get(property)?.value ?? "",
        getPropertyPriority: (property: string) => properties.get(property)?.priority ?? "",
        setProperty(property: string, value: string, priority = "") {
            for (const name of affected(property)) properties.set(name, { value, priority });
        },
        removeProperty(property: string) {
            for (const name of affected(property)) properties.delete(name);
        },
    };
}

function createDocument() {
    const root = createStyle();
    const body = createStyle();
    const document = { documentElement: { style: root }, body: { style: body } } as unknown as Document;
    const expectOverflow = (value: string) => {
        for (const style of [root, body]) {
            expect(style.getPropertyValue("overflow-x")).toBe(value);
            expect(style.getPropertyValue("overflow-y")).toBe(value);
        }
    };
    return { document, root, body, expectOverflow };
}

describe("Mobile scroll lock", () => {
    it.each(["intro", "menu"] as const)("keeps the document locked when the %s releases first", (first) => {
        const { document, expectOverflow } = createDocument();
        const releases = {
            intro: lockMobileScroll(document),
            menu: lockMobileScroll(document),
        };
        expectOverflow("hidden");

        releases[first]();
        releases[first]();
        expectOverflow("hidden");

        releases[first === "intro" ? "menu" : "intro"]();
        expectOverflow("");
    });

    it("allows the menu to lock again after the intro finishes before acquisition", () => {
        const { document, expectOverflow } = createDocument();
        const releaseIntro = lockMobileScroll(document);
        releaseIntro();
        expectOverflow("");

        for (let opening = 0; opening < 2; opening += 1) {
            const releaseMenu = lockMobileScroll(document);
            releaseIntro();
            expectOverflow("hidden");
            releaseMenu();
            expectOverflow("");
        }
    });

    it("restores inline axis values and priorities after the final release", () => {
        const { document, root, body, expectOverflow } = createDocument();
        root.setProperty("overflow-y", "scroll", "important");
        body.setProperty("overflow-x", "clip");
        const release = lockMobileScroll(document);
        expectOverflow("hidden");

        release();
        expect(root.getPropertyValue("overflow-x")).toBe("");
        expect(root.getPropertyValue("overflow-y")).toBe("scroll");
        expect(root.getPropertyPriority("overflow-y")).toBe("important");
        expect(body.getPropertyValue("overflow-x")).toBe("clip");
        expect(body.getPropertyValue("overflow-y")).toBe("");
    });
});
