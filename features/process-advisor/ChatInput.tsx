import type { FormEvent, Ref } from "react";

type ChatInputProps = {
    inputRef: Ref<HTMLInputElement>;
    value: string;
    onChange: (value: string) => void;
    onSubmit: () => void;
    disabled?: boolean;
    placeholder: string;
    label: string;
    sendLabel: string;
    note: string;
};

export default function ChatInput({ inputRef, value, onChange, onSubmit, disabled, placeholder, label, sendLabel, note }: ChatInputProps) {
    const canSend = value.trim().length > 0 && !disabled;

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (canSend) onSubmit();
    }

    return (
        <form onSubmit={handleSubmit} className="shrink-0 border-t border-[#ECE9F5] bg-white px-4 py-4 sm:px-5">
            <div className="flex items-center gap-2 rounded-2xl border border-[#E8E4F2] bg-[#F9F8FD] p-2 transition-colors duration-200 focus-within:border-[#8C84E8] focus-within:ring-2 focus-within:ring-[#5E56E7]/10">
                <label htmlFor="process-advisor-input" className="sr-only">
                    {label}
                </label>
                <input
                    id="process-advisor-input"
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    maxLength={300}
                    autoComplete="off"
                    placeholder={placeholder}
                    className="h-10 min-w-0 flex-1 bg-transparent px-2 text-[15px] leading-normal text-[#292638] outline-none placeholder:text-[#737378] sm:h-11"
                />
                <button
                    type="submit"
                    disabled={!canSend}
                    aria-label={sendLabel}
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#5E56E7] text-white transition-[background-color,opacity,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#4B43CE] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0 motion-reduce:transition-none"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                </button>
            </div>
            <p data-process-desk-note="" className="mt-2.5 px-1 text-[10px] leading-[1.5] text-[#737378]">
                {note}
            </p>
        </form>
    );
}
