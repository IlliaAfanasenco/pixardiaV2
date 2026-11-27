import Link from "next/link";

import styles from "./ProcessAdvisor.module.css";

export type AdvisorMessage = {
    id: string;
    role: "ai" | "user";
    text: string;
    hint?: string;
    summary?: {
        title: string;
        rows: ReadonlyArray<readonly [string, string]>;
        ctaLabel: string;
        note: string;
    };
};

type Labels = { desk: string; user: string; ctaHref: string };

function Caption({
    children,
    right = false,
    center = false,
}: {
    children: string;
    right?: boolean;
    center?: boolean;
}) {
    return (
        <p
            className={`mb-2 text-[10px] font-bold uppercase tracking-[0.1em] ${
                right
                    ? "self-end text-[#737378]"
                    : center
                      ? "text-center text-[#6B61C8]"
                      : "text-[#737378]"
            }`}
        >
            {children}
        </p>
    );
}

export default function ChatMessage({ message, labels }: { message: AdvisorMessage; labels: Labels }) {
    if (message.role === "user") {
        return (
            <div className={`${styles.message} flex flex-col items-end`}>
                <Caption right>{labels.user}</Caption>
                <p className="max-w-[88%] break-words rounded-2xl rounded-br-md border border-[#5E56D8] bg-[#625AE0] px-4 py-3 text-sm leading-[1.55] text-white shadow-[0_6px_18px_rgba(94,86,231,0.16)] sm:max-w-[80%]">
                    {message.text}
                </p>
            </div>
        );
    }

    const isIntro = message.id === "intro";

    return (
        <div className={`${styles.message} flex flex-col ${isIntro ? "items-center text-center" : "items-start"}`}>
            <Caption center={isIntro}>{labels.desk}</Caption>
            <div
                className={`w-full min-w-0 max-w-[94%] break-words rounded-2xl border border-[#EAE7F3] bg-white px-4 py-4 text-sm leading-[1.6] text-[#393548] shadow-[0_8px_24px_rgba(38,31,78,0.05)] sm:max-w-[88%] sm:px-5 ${
                    isIntro ? "max-w-[520px] border-transparent bg-transparent px-0 text-center shadow-none" : "border-l-2 border-l-[#6B61E8]"
                }`}
            >
                <p className={isIntro ? "text-[20px] font-extrabold leading-[1.3] tracking-[-0.02em] text-[#292638] sm:text-[22px]" : "font-semibold text-[#302C40]"}>
                    {message.text}
                </p>
                {message.hint && <p className="mt-2 text-[14px] leading-[1.6] text-[#777487]">{message.hint}</p>}

                {message.summary && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-[#EAE7F3] bg-[#FBFAFF] text-left">
                        <p className="border-b border-[#EAE7F3] px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6B61C8]">
                            {message.summary.title}
                        </p>
                        <dl>
                            {message.summary.rows.map(([label, value]) => (
                                <div
                                    key={label}
                                    className="grid grid-cols-[minmax(92px,0.34fr)_minmax(0,1fr)] gap-3 border-b border-[#EEEAF5] px-4 py-3 last:border-b-0"
                                >
                                    <dt className="text-[10px] font-bold uppercase leading-[1.6] tracking-[0.06em] text-[#737378]">{label}</dt>
                                    <dd className="text-[13px] font-semibold leading-[1.45] text-[#302C40]">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <Link
                            href={labels.ctaHref}
                            className="flex min-h-11 items-center justify-between gap-4 bg-[#5E56E7] px-4 text-[11px] font-bold uppercase tracking-[0.06em] text-white transition-colors duration-200 hover:bg-[#4B43CE]"
                        >
                            {message.summary.ctaLabel}
                        </Link>
                        <p data-process-desk-note="" className="px-4 py-2.5 text-[10px] leading-[1.5] text-[#737378]">
                            {message.summary.note}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export function TypingIndicator({ label, caption }: { label: string; caption: string }) {
    return (
        <div className={`${styles.message} flex flex-col items-start`} role="status">
            <Caption>{caption}</Caption>
            <div className="flex h-10 items-center gap-1.5 rounded-xl border border-[#EAE7F3] bg-white px-4 shadow-[0_5px_16px_rgba(38,31,78,0.04)]">
                <span className="sr-only">{label}</span>
                <span aria-hidden="true" className={styles.dot} />
                <span aria-hidden="true" className={styles.dot} />
                <span aria-hidden="true" className={styles.dot} />
            </div>
        </div>
    );
}
