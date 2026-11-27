"use client";

import { useLayoutEffect, useState } from "react";
import { createLead } from "@/features/contact/contactApi";
import type { LeadInput } from "@/lib/validators/lead";

type FieldErrors<Field extends string> = Partial<Record<Field, string>>;
type SubmissionError<Field extends string> = {
    errors: FieldErrors<Field>;
    requestError: string;
};
type Feedback<Field extends string> = SubmissionError<Field> & {
    context: string;
    status: "idle" | "submitting" | "success" | "error";
};

function idleFeedback<Field extends string>(context: string): Feedback<Field> {
    return { context, status: "idle", errors: {}, requestError: "" };
}

type SubmissionCallbacks = {
    onStart: () => void;
    onSuccess: () => void;
    onError: (error: unknown) => void;
    onSettled: () => void;
};

export function createContactRequestLifecycle() {
    let inFlight = false;
    let revision = 0;

    return {
        hasPendingRequest: () => inFlight,
        invalidate: () => {
            revision += 1;
        },
        async submit(payload: LeadInput, callbacks: SubmissionCallbacks) {
            if (inFlight) return;
            const submittedRevision = revision;
            inFlight = true;
            try {
                callbacks.onStart();
                await createLead(payload);
                if (revision === submittedRevision) callbacks.onSuccess();
            } catch (error) {
                if (revision === submittedRevision) callbacks.onError(error);
            } finally {
                inFlight = false;
                callbacks.onSettled();
            }
        },
    };
}

export function useContactSubmission<Field extends string>(context: string) {
    const [lifecycle] = useState(createContactRequestLifecycle);
    const [isInFlight, setIsInFlight] = useState(false);
    const [feedback, setFeedback] = useState(() => idleFeedback<Field>(context));
    const currentFeedback = feedback.context === context ? feedback : idleFeedback<Field>(context);
    if (feedback !== currentFeedback) setFeedback(currentFeedback);

    // Invalidate callbacks at the commit boundary on context change or unmount.
    useLayoutEffect(() => lifecycle.invalidate, [context, lifecycle]);

    function draftChanged(...fields: Field[]) {
        lifecycle.invalidate();
        setFeedback((current) => {
            const errors = { ...current.errors };
            for (const field of fields) delete errors[field];
            return { ...idleFeedback<Field>(context), errors };
        });
    }

    function showValidationErrors(errors: FieldErrors<Field>) {
        setFeedback({ ...idleFeedback<Field>(context), errors });
    }

    function submit(
        payload: LeadInput,
        onSuccess: () => void,
        formatError: (error: unknown) => SubmissionError<Field>,
    ) {
        return lifecycle.submit(payload, {
            onStart: () => {
                setIsInFlight(true);
                setFeedback({ ...idleFeedback<Field>(context), status: "submitting" });
            },
            onSuccess: () => {
                onSuccess();
                setFeedback({ ...idleFeedback<Field>(context), status: "success" });
            },
            onError: (error) => setFeedback({ context, status: "error", ...formatError(error) }),
            onSettled: () => setIsInFlight(false),
        });
    }

    return {
        ...currentFeedback,
        hasPendingRequest: lifecycle.hasPendingRequest,
        isInFlight,
        draftChanged,
        showValidationErrors,
        submit,
    };
}
