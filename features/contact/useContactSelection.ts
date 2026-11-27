"use client";

import { useState } from "react";

export function useContactSelection<Selection>(contextKey: string, prefill: Selection) {
    const [state, setState] = useState<{ contextKey: string; generation: number; override: Selection | null }>({
        contextKey,
        generation: 0,
        override: null,
    });

    // Drop the old override even if a later navigation returns to that context.
    const sameContext = state.contextKey === contextKey;
    const generation = sameContext ? state.generation : state.generation + 1;
    if (!sameContext) setState({ contextKey, generation, override: null });

    return {
        generation,
        selection: (sameContext ? state.override : null) ?? prefill,
        setOverride: (override: Selection | null) => {
            setState((current) => current.generation === generation ? { ...current, override } : current);
        },
    };
}
