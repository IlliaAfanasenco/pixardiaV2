import type { Step } from "./flow";

type ChoicePanelProps = {
    step: Step;
    selected: string[];
    translate: (key: string) => string;
    onPick: (option: string) => void;
    onToggle: (option: string) => void;
    onContinue: () => void;
    onSkip: () => void;
    labels: { hintSingle: string; hintMulti: string; next: string; skip: string };
};

/** Answer options for the current question. Typed answers stay available in the input. */
export default function ChoicePanel({ step, selected, translate, onPick, onToggle, onContinue, onSkip, labels }: ChoicePanelProps) {
    if (!step.options) return null;
    const multi = Boolean(step.multi);

    return (
        <div data-process-options="" className="space-y-3 pt-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#737378]">
                {multi ? labels.hintMulti : labels.hintSingle}
            </p>

            <div className="flex flex-wrap gap-2.5">
                {step.options.map((option) => {
                    const active = selected.includes(option);
                    return (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={multi ? active : undefined}
                            onClick={() => (multi ? onToggle(option) : onPick(option))}
                            className={`flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-semibold leading-tight transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E56E7] motion-reduce:transition-none ${
                                active
                                    ? "border-[#5E56E7] bg-[#F0EEFF] text-[#5149DA] shadow-[0_2px_8px_rgba(94,86,231,0.10)]"
                                    : "border-[#E7E4F0] bg-white text-[#4B475B] hover:border-[#A9A2E9] hover:bg-[#FAF9FF]"
                            }`}
                        >
                            {multi && (
                                <span
                                    aria-hidden="true"
                                    className={`flex size-4 shrink-0 items-center justify-center rounded-[5px] border text-[10px] leading-none ${
                                        active ? "border-[#5E56E7] bg-[#5E56E7] text-white" : "border-[#C9C5D7] bg-white"
                                    }`}
                                >
                                    {active ? "✓" : ""}
                                </span>
                            )}
                            {translate(option)}
                        </button>
                    );
                })}
            </div>

            <div className="flex items-center gap-3 pt-1">
                {multi && (
                    <button
                        type="button"
                        onClick={onContinue}
                        disabled={selected.length === 0}
                        className="min-h-10 rounded-xl bg-[#5E56E7] px-4 text-[11px] font-bold uppercase tracking-[0.06em] text-white transition-colors duration-200 hover:bg-[#4B43CE] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                        {labels.next}
                    </button>
                )}
                {step.skippable && (
                    <button
                        type="button"
                        onClick={onSkip}
                        className="min-h-10 rounded-lg px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737378] transition-colors hover:bg-[#F2F0FA] hover:text-[#5149DA]"
                    >
                        {labels.skip}
                    </button>
                )}
            </div>
        </div>
    );
}
