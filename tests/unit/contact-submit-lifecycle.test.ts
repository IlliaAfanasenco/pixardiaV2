import { beforeEach, describe, expect, it, vi } from "vitest";
import { createLead } from "@/features/contact/contactApi";
import { createContactRequestLifecycle } from "@/features/contact/useContactSubmission";
import type { LeadInput } from "@/lib/validators/lead";

vi.mock("@/features/contact/contactApi", () => ({ createLead: vi.fn() }));
const mockCreateLead = vi.mocked(createLead);
const original: LeadInput = {
    name: "Original Tester",
    email: "original@example.invalid",
    message: "Please review the requirements for the original project.",
    language: "de",
    serviceCode: "ECOMMERCE",
    privacyAccepted: true,
    website: "",
};
const edited: LeadInput = {
    ...original,
    name: "Updated Tester",
    email: "updated@example.invalid",
    message: "Please review the revised requirements for this project.",
    serviceCode: "AI_AUTOMATION",
};

function callbacks() {
    return { onStart: vi.fn(), onSuccess: vi.fn(), onError: vi.fn(), onSettled: vi.fn() };
}

function deferLead() {
    let resolve!: () => void;
    let reject!: (reason: Error) => void;
    const response = new Promise<void>((resolveResponse, rejectResponse) => {
        resolve = resolveResponse;
        reject = rejectResponse;
    });
    mockCreateLead.mockReturnValueOnce(response);
    return { resolve, reject };
}

describe("Contact request lifecycle shared by Desktop and Mobile", () => {
    beforeEach(() => mockCreateLead.mockReset());

    it("sends one POST for synchronous double submit and commits an ordinary success", async () => {
        const lifecycle = createContactRequestLifecycle();
        const response = deferLead();
        const first = callbacks();
        const duplicate = callbacks();

        const pending = lifecycle.submit(original, first);
        await lifecycle.submit(original, duplicate);

        expect(lifecycle.hasPendingRequest()).toBe(true);
        expect(mockCreateLead.mock.calls).toEqual([[original]]);
        expect(first.onStart).toHaveBeenCalledOnce();
        expect(duplicate.onStart).not.toHaveBeenCalled();

        response.resolve();
        await pending;
        expect(first.onSuccess).toHaveBeenCalledOnce();
        expect(first.onError).not.toHaveBeenCalled();
        expect(first.onSettled).toHaveBeenCalledOnce();
        expect(lifecycle.hasPendingRequest()).toBe(false);
    });

    it.each(["success", "error"])("blocks resubmission after an edit and discards a late %s", async (outcome) => {
        const lifecycle = createContactRequestLifecycle();
        const response = deferLead();
        const first = callbacks();
        const pending = lifecycle.submit(original, first);
        lifecycle.invalidate();

        await lifecycle.submit(edited, callbacks());
        expect(lifecycle.hasPendingRequest()).toBe(true);
        expect(mockCreateLead.mock.calls).toEqual([[original]]);
        if (outcome === "success") response.resolve();
        else response.reject(new Error("Old request failed"));
        await pending;

        expect(first.onSuccess).not.toHaveBeenCalled();
        expect(first.onError).not.toHaveBeenCalled();
        expect(first.onSettled).toHaveBeenCalledOnce();
        expect(lifecycle.hasPendingRequest()).toBe(false);

        mockCreateLead.mockResolvedValueOnce(undefined);
        const retry = callbacks();
        await lifecycle.submit(edited, retry);
        expect(mockCreateLead.mock.calls).toEqual([[original], [edited]]);
        expect(retry.onSuccess).toHaveBeenCalledOnce();
    });

    it("invalidates a pending response even after the original context returns", async () => {
        const lifecycle = createContactRequestLifecycle();
        const response = deferLead();
        const first = callbacks();
        const pending = lifecycle.submit(original, first);

        lifecycle.invalidate(); // A → B
        lifecycle.invalidate(); // B → A
        response.resolve();
        await pending;

        expect(first.onSuccess).not.toHaveBeenCalled();
        expect(first.onError).not.toHaveBeenCalled();
        expect(lifecycle.hasPendingRequest()).toBe(false);
    });

    it("publishes a current error and releases the lock", async () => {
        const lifecycle = createContactRequestLifecycle();
        const response = deferLead();
        const current = callbacks();
        const pending = lifecycle.submit(original, current);
        const error = new Error("Current request failed");
        response.reject(error);
        await pending;

        expect(current.onSuccess).not.toHaveBeenCalled();
        expect(current.onError).toHaveBeenCalledExactlyOnceWith(error);
        expect(current.onSettled).toHaveBeenCalledOnce();
        expect(lifecycle.hasPendingRequest()).toBe(false);
    });
});
