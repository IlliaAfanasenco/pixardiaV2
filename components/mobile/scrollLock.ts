type ScrollLock = {
    holders: number;
    restore: () => void;
};

const locks = new WeakMap<Document, ScrollLock>();

function lockOverflow(style: CSSStyleDeclaration) {
    const original = ["overflow-x", "overflow-y"].map((property) => ({
        property,
        value: style.getPropertyValue(property),
        priority: style.getPropertyPriority(property),
    }));
    style.setProperty("overflow", "hidden");

    return () => {
        style.removeProperty("overflow");
        for (const { property, value, priority } of original) {
            if (value) style.setProperty(property, value, priority);
        }
    };
}

export function lockMobileScroll(document: Document) {
    let lock = locks.get(document);
    if (!lock) {
        const restoreRoot = lockOverflow(document.documentElement.style);
        const restoreBody = lockOverflow(document.body.style);
        lock = {
            holders: 0,
            restore: () => {
                restoreRoot();
                restoreBody();
            },
        };
        locks.set(document, lock);
    }

    lock.holders += 1;
    let released = false;
    return () => {
        if (released) return;
        released = true;
        lock.holders -= 1;
        if (lock.holders === 0) {
            locks.delete(document);
            lock.restore();
        }
    };
}
