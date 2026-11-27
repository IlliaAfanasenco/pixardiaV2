"use client";

import { useEffect, useRef, useSyncExternalStore, type Ref } from "react";

import { useI18n } from "@/i18n/LocaleProvider";
import { publicPath } from "@/i18n/navigation";

import ChatInput from "./ChatInput";
import ChatMessage, { TypingIndicator } from "./ChatMessage";
import ChoicePanel from "./ChoicePanel";
import type { useProjectDesk } from "./useProjectDesk";
import styles from "./ProcessAdvisor.module.css";

type ProcessAdvisorChatProps = {
    inputRef: Ref<HTMLInputElement>;
    desk: ReturnType<typeof useProjectDesk>;
    highlighted: boolean;
};

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
    const query = window.matchMedia(reducedMotionQuery);
    query.addEventListener("change", callback);
    return () => query.removeEventListener("change", callback);
}

export default function ProcessAdvisorChat({ inputRef, desk, highlighted }: ProcessAdvisorChatProps) {
    const { t, locale } = useI18n();
    const { messages, step, isTyping } = desk;
    const scrollRef = useRef<HTMLDivElement>(null);
    const reducedMotion = useSyncExternalStore(
        subscribeReducedMotion,
        () => window.matchMedia(reducedMotionQuery).matches,
        () => false,
    );

    useEffect(() => {
        const node = scrollRef.current;
        if (!node) return;
        node.scrollTo({ top: node.scrollHeight, behavior: reducedMotion ? "auto" : "smooth" });
    }, [messages, isTyping, step, reducedMotion]);

    const controlClass =
        "inline-flex min-h-9 items-center rounded-lg px-3 text-[11px] font-semibold text-[#777487] transition-colors duration-200 hover:bg-[#F2F0FA] hover:text-[#5149DA] disabled:cursor-not-allowed disabled:opacity-35";

    return (
        <div
            data-process-advisor-window=""
            className={`flex min-w-0 flex-col overflow-hidden rounded-[22px] border bg-[#FBFAFF] shadow-[0_18px_54px_rgba(38,31,78,0.12)] transition-[border-color,box-shadow] duration-300 max-lg:h-[clamp(500px,76svh,640px)] lg:absolute lg:inset-0 motion-reduce:transition-none ${
                highlighted
                    ? "border-[#7A70E8] shadow-[0_18px_60px_rgba(94,86,231,0.18)]"
                    : "border-[#E8E4F2]"
            }`}
        >
            <header
                data-process-desk-header=""
                className="flex min-h-[72px] shrink-0 items-center justify-between gap-4 border-b border-[#ECE9F5] bg-white px-4 py-3.5 sm:px-5"
            >
                <div className="flex min-w-0 items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F0EEFF] text-[#5E56E7]"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 3.5 13.9 9l5.6 2-5.6 2-1.9 5.5L10.1 13 4.5 11l5.6-2L12 3.5Z" />
                            <path d="m19 3 .6 1.8L21.5 5.5l-1.9.7L19 8l-.6-1.8-1.9-.7 1.9-.7L19 3Z" />
                        </svg>
                    </span>
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#737378]">
                            PIXARDIA
                        </p>
                        <p className="truncate text-sm font-extrabold tracking-[-0.02em] text-[#292638] sm:text-base">
                            {t("PROJECT DESK")}
                        </p>
                    </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F0FAF4] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#28764F]">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#38A169]" />
                    {locale === "de" ? "BEREIT" : "READY"}
                </span>
            </header>

            <div
                data-process-desk-toolbar=""
                className="flex shrink-0 items-center justify-end gap-1 border-b border-[#ECE9F5] bg-white px-3 py-2 sm:px-4"
            >
                <button type="button" onClick={desk.back} disabled={!desk.canGoBack} className={controlClass}>
                    ← {t("BACK")}
                </button>
                <button type="button" onClick={desk.restart} className={controlClass}>
                    {t("RESTART")}
                </button>
            </div>

            <div
                ref={scrollRef}
                data-process-desk-log=""
                role="log"
                aria-live="polite"
                aria-label={t("Project Desk conversation")}
                className={`${styles.scroll} min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,#F8F7FC_0%,#FFFFFF_100%)] px-4 py-5 sm:px-6 sm:py-6 ${
                    messages.length === 1 && step?.id === "intent"
                        ? "flex flex-col justify-center"
                        : "space-y-5"
                }`}
            >
                {messages.map((message) => (
                    <ChatMessage
                        key={message.id}
                        message={message}
                        labels={{ desk: t("PROJECT DESK"), user: t("YOU"), ctaHref: publicPath(locale, "/contact") }}
                    />
                ))}
                {isTyping && <TypingIndicator label={t("Project Desk is typing")} caption={t("PROJECT DESK")} />}
                {step && !isTyping && (
                    <ChoicePanel
                        key={step.id}
                        step={step}
                        selected={desk.selected}
                        translate={t}
                        onPick={desk.answer}
                        onToggle={desk.toggle}
                        onContinue={desk.submitSelection}
                        onSkip={desk.skip}
                        labels={{
                            hintSingle: t("SELECT ONE"),
                            hintMulti: t("SELECT ALL THAT APPLY"),
                            next: t("CONTINUE →"),
                            skip: t("SKIP"),
                        }}
                    />
                )}
            </div>

            <ChatInput
                inputRef={inputRef}
                value={desk.input}
                onChange={desk.setInput}
                onSubmit={desk.submitText}
                disabled={isTyping || step?.id === "summary"}
                placeholder={t(step?.id === "intent" ? "Describe what you’d like to create..." : "Or type your own answer...")}
                label={t("Message Project Desk")}
                sendLabel={t("Send message")}
                note={t("Preview — guided prototype. Nothing is sent or saved.")}
            />
        </div>
    );
}
