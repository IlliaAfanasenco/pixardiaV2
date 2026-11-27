"use client";
import FieldIcon from "@/components/ContactFieldIcon";
import { translator, getDictionary } from "@/i18n/getDictionary";
import type { SiteLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/navigation";
import { localized } from "@/i18n/localized";
import { useI18n } from "@/i18n/LocaleProvider";

import Image from "next/image";
import {
    type ChangeEvent,
    type FormEvent,
    useState,
} from "react";

import { siteConfig } from "@/config/site";
import { services } from "@/content/services";
import {
    ContactApiError,
} from "@/features/contact/contactApi";
import { contactContextKey, defaultContactPrefill } from "@/features/contact/contactPrefill";
import { useContactSelection } from "@/features/contact/useContactSelection";
import { useContactSubmission } from "@/features/contact/useContactSubmission";
import { leadSchema } from "@/lib/validators/lead";
import { type ServiceCode } from "@/types/services";

type ContactSectionProps = {
    defaultServiceCode?: ServiceCode;
    prefillContextKey?: string;
};

type FormState = {
    name: string;
    email: string;
    message: string;
    privacyAccepted: boolean;
    website: string;
};

type FieldErrors = Partial<
    Record<keyof FormState | "serviceCode", string>
>;

const initialForm: FormState = {
    name: "",
    email: "",
    message: "",
    privacyAccepted: false,
    website: "",
};
const defaultContextKey = contactContextKey({});

const inputFieldClass =
    "w-full min-w-0 not-[textarea]:min-h-12 border border-[#82818a] bg-[#faf9f7] px-3 py-2.5 text-base leading-normal text-[#1e1e1e] placeholder:text-[#64646e] aria-invalid:border-[#b4232d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5149da]";

const fieldWrapperClass =
    "flex min-w-0 flex-col gap-2";


function isContactField(field: string): field is keyof FieldErrors {
    return field === "serviceCode" || Object.hasOwn(initialForm, field);
}

function fieldError(field: string, message: string, locale: SiteLocale): string {
    const t = translator(locale);
    if (field === "serviceCode") return t("Please select a project type");
    return Object.hasOwn(getDictionary(locale).ui, message) ? t(message) : t("Please check this field");
}

function getValidationErrors(
    issues: {
        path: PropertyKey[];
        message: string;
    }[],
    locale: SiteLocale,
): FieldErrors {
    const errors: FieldErrors = {};
    for (const issue of issues) {
        const field = issue.path[0];

        if (
            typeof field === "string" &&
            isContactField(field) &&
            !errors[field]
        ) {
            errors[field] =
                fieldError(field, issue.message, locale);
        }
    }

    return errors;
}

function getServerErrors(
    fields:
        | Record<string, string[] | undefined>
        | undefined,
    locale: SiteLocale,
): FieldErrors {
    if (!fields) {
        return {};
    }

    const errors: FieldErrors = {};
    for (const [field, messages] of Object.entries(
        fields,
    )) {
        if (
            isContactField(field) &&
            messages?.[0]
        ) {
            errors[field] =
                fieldError(field, messages[0], locale);
        }
    }

    return errors;
}

type ContactChannelIconName =
    | "mail"
    | "instagram"
    | "facebook"
    | "linkedin"
    | "telegram"
    | "whatsapp"
    | "github";

type ContactChannel = {
    label: string;
    href: string | null;
    icon: ContactChannelIconName;
};

function ContactChannelIcon({ name }: { name: ContactChannelIconName }) {
    const common = {
        width: 20,
        height: 20,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
        "aria-hidden": true,
    };

    switch (name) {
        case "mail":
            return (
                <svg {...common}>
                    <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                    <path d="m4.5 7 7.5 6 7.5-6" />
                </svg>
            );
        case "instagram":
            return (
                <svg {...common}>
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
            );
        case "facebook":
            return (
                <svg {...common} fill="currentColor" stroke="none">
                    <path d="M14.7 21v-7.7h2.6l.4-3h-3V8.4c0-.9.3-1.5 1.5-1.5h1.6V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2h-2.7v3h2.7V21h3.4Z" />
                </svg>
            );
        case "linkedin":
            return (
                <svg {...common} fill="currentColor" stroke="none">
                    <path d="M5.1 8.7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.4 10.2h3.5V21H3.4V10.2Zm5.7 0h3.4v1.5h.1c.5-.9 1.6-1.8 3.3-1.8 3.5 0 4.1 2.3 4.1 5.3V21h-3.5v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21H9.1V10.2Z" />
                </svg>
            );
        case "telegram":
            return (
                <svg {...common} fill="currentColor" stroke="none">
                    <path d="m21.5 3.2-3.2 17.1c-.2 1.2-.9 1.5-1.9.9l-5.2-3.8-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.3 9.7-8.8c.4-.4-.1-.6-.6-.2L5.2 13.5.1 11.9c-1.1-.3-1.1-1.1.2-1.6L20.2 2.6c.9-.3 1.6.2 1.3.6Z" />
                </svg>
            );
        case "whatsapp":
            return (
                <svg {...common}>
                    <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.2L4 20l1.1-4a8.2 8.2 0 1 1 15.1-4.2Z" />
                    <path d="M9 8.5c.3-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4-.1.6.5.9 1.3 1.7 2.3 2.2.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.5-1.2.7-2 .5-1.1-.2-2.5-.9-3.8-2.1-1.1-1-2-2.3-2.3-3.4-.3-1 .1-1.9.5-2.5Z" />
                </svg>
            );
        case "github":
            return (
                <svg {...common} fill="currentColor" stroke="none">
                    <path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.2.8-.6v-2.1c-3.2.7-3.9-1.3-3.9-1.3-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.7 1.2 3.4.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.9 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.3.8 1 .8 2v3.1c0 .4.2.7.8.6A11.1 11.1 0 0 0 12 .9Z" />
                </svg>
            );
    }
    return null;
}

function isStudentGithubUrl(value: string): boolean {
    try {
        const url = new URL(value);
        const owner = url.pathname.split("/").filter(Boolean)[0]?.toLowerCase();
        return (
            (url.hostname.toLowerCase() === "github.com" ||
                url.hostname.toLowerCase() === "www.github.com") &&
            owner === "illiaafanasenco"
        );
    } catch {
        return false;
    }
}

export default function ContactSection({
    defaultServiceCode = defaultContactPrefill.serviceCode,
    prefillContextKey = defaultContextKey,
}: ContactSectionProps) {
    const { locale: language, t, dictionary } = useI18n();
    const locale = language;
    const text = dictionary.contact;

    const [form, setForm] = useState(initialForm);
    const { generation, selection: serviceCode, setOverride } = useContactSelection(prefillContextKey, defaultServiceCode);
    const { errors, status, requestError, hasPendingRequest, isInFlight, draftChanged, showValidationErrors, submit } =
        useContactSubmission<keyof FieldErrors>(`${generation}:${language}:${defaultServiceCode}`);

    const githubCandidate = siteConfig.contact.github;
    const studentGithubUrl =
        githubCandidate && isStudentGithubUrl(githubCandidate)
            ? githubCandidate
            : null;

    const contactLinks: ContactChannel[] = [
        ...(siteConfig.contact.email
            ? [{ label: "Email", href: `mailto:${siteConfig.contact.email}`, icon: "mail" as const }]
            : []),
        { label: "Instagram", href: null, icon: "instagram" },
        { label: "Facebook", href: null, icon: "facebook" },
        { label: "LinkedIn", href: siteConfig.contact.linkedin || null, icon: "linkedin" },
        { label: "Telegram", href: siteConfig.contact.telegram || null, icon: "telegram" },
        { label: "WhatsApp", href: siteConfig.contact.whatsapp || null, icon: "whatsapp" },
        ...(studentGithubUrl
            ? [{ label: "GitHub", href: studentGithubUrl, icon: "github" as const }]
            : []),
    ];

    function updateTextField(
        event: ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement
        >,
    ): void {
        const field =
            event.target.name as keyof FormState;
        const value = event.target.value;

        setForm((current) => ({
            ...current,
            [field]: value,
        }));
        draftChanged(field);
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> {
        event.preventDefault();
        if (hasPendingRequest()) return;

        const parsed = leadSchema.safeParse({
            name: form.name,
            email: form.email,
            message: form.message,
            serviceCode,
            language,
            privacyAccepted: form.privacyAccepted,
            website: form.website,
        });

        if (!parsed.success) {
            showValidationErrors(
                getValidationErrors(
                    parsed.error.issues,
                    locale,
                ),
            );

            return;
        }

        await submit(parsed.data, () => {
            setForm(initialForm);
            setOverride(null);
        }, (error) => ({
            errors: error instanceof ContactApiError ? getServerErrors(error.fields, locale) : {},
            requestError: error instanceof ContactApiError && error.status === 429 ? text.rateLimit : text.error,
        }));
    }

    return (
        <section
            id="contact"
            className="w-full py-8 md:py-12"
            aria-labelledby="contact-title"
            data-story-section="contact"
            data-story-step="6"
            data-motion="fade-up"
            data-motion-state="pending"
        >
            <div className="contact-wide-decor" aria-hidden="true">
                <div className="contact-editorial-rail">
                    <span>06 / 06</span>
                    <span className="contact-editorial-rail__line" />
                    <span className="contact-editorial-rail__vertical">CREATIVITY × TECHNOLOGY</span>
                    <span className="contact-editorial-rail__indicator" />
                    <span className="contact-editorial-rail__coordinate">+ &nbsp; Y / 006</span>
                </div>

                <div className="contact-project-notes">
                    <span className="contact-project-notes__index">ORBIT / 06</span>
                    <span>PROJECT INTAKE</span>
                    <span>CONNECTION READY</span>
                    <span>LET&apos;S CREATE</span>
                    <span>BUILD BEYOND.</span>
                </div>

                <svg className="contact-signal-geometry" viewBox="0 0 160 200" fill="none" focusable="false">
                    <path d="M20 16v44l40 40v32l48 48h32" />
                    <path d="M12 16h16M52 100h16M60 92v16M132 172v16" />
                    <circle className="contact-decor__satellite" cx="20" cy="60" r="2" />
                    <circle className="contact-decor__violet" cx="60" cy="132" r="2.5" />
                    <circle className="contact-decor__lime" cx="108" cy="180" r="2.5" />
                </svg>
            </div>
            <div className="site-container" data-contact-shell="">
                <div
                    className="flex justify-center gap-3 xl:justify-start"
                    data-contact-kicker=""
                >
                    <div
                        className="h-2 w-2 bg-[#5149DA]"
                        aria-hidden="true"
                    />

                    <p className="text-xs font-bold uppercase leading-none tracking-[0.06em] text-[#5149da]">
                        {t("06 / START A PROJECT")}
                    </p>
                </div>

                <div className="mt-6 flex flex-col items-center gap-6 text-center xl:flex-row xl:items-start xl:justify-between xl:text-left" data-contact-heading="">
                    <h2
                        id="contact-title"
                        data-contact-title=""
                        className="max-w-[720px] text-[clamp(40px,7vw,94px)] font-black uppercase leading-[0.9] tracking-[-0.03em] text-[#1E1E1E]"
                    >
                        {t("Let’s Build What’s Next")}
                    </h2>

                    <Image
                        src="/images/stampCon.svg"
                        data-contact-stamp=""
                        alt=""
                        aria-hidden="true"
                        width={160}
                        height={160}
                        className="hidden h-auto w-[clamp(90px,12vw,160px)] object-contain xl:block"
                    />
                </div>

                <div
                    className="mt-[34px] h-0.5 w-full origin-left bg-[#353638]"
                    data-contact-rule=""
                />

                <div
                    className="grid grid-cols-1 items-start justify-items-center gap-8 pt-6 text-center xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] xl:justify-items-stretch xl:gap-[clamp(36px,5vw,74px)] xl:pt-9 xl:text-left"
                    data-contact-grid=""
                >
                    <div
                        className="flex w-full max-w-[620px] flex-col items-center xl:max-w-none xl:items-start"
                        data-contact-copy=""
                    >
                        <p className="max-w-[36ch] text-base leading-[1.55] text-[#4e4e55] xl:text-lg">
                            {text.intro}
                        </p>

                        <div className="mt-[18px] flex flex-col gap-3" data-contact-details="">
                            <p className="text-sm leading-snug text-[#54545c]">
                                {text.location}
                            </p>

                            <p className="text-sm leading-snug text-[#54545c]">
                                {text.responseTime}
                            </p>

                            <p className="text-sm leading-snug text-[#54545c]">
                                {text.availability}
                            </p>
                        </div>

                        <p className="mt-[30px] text-xs font-bold uppercase leading-snug tracking-[0.06em] text-[#54545c]">
                            {text.connect}
                        </p>

                        <div
                            className="mt-[21px] grid w-full max-w-[420px] grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-3"
                            data-contact-channels=""
                        >
                            {contactLinks.map((item) => {
                                const channelContent = (
                                    <>
                                        <span
                                            aria-hidden="true"
                                            className={`flex size-10 items-center justify-center rounded-xl ${
                                                item.href
                                                    ? "bg-[#F0EEFF] text-[#5149DA]"
                                                    : "bg-[#F0EFF5] text-[#9692A5]"
                                            }`}
                                        >
                                            <ContactChannelIcon name={item.icon} />
                                        </span>
                                        <span className="text-[11px] font-bold leading-none">
                                            {t(item.label)}
                                        </span>
                                        <span
                                            className={`text-[8px] font-bold uppercase tracking-[0.08em] ${
                                                item.href ? "text-[#39815D]" : "text-[#9A96A8]"
                                            }`}
                                        >
                                            {item.href
                                                ? locale === "de" ? "AKTIV" : "ACTIVE"
                                                : locale === "de" ? "DEMNÄCHST" : "COMING SOON"}
                                        </span>
                                    </>
                                );

                                const channelClass = `flex min-h-[104px] flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-center transition-all duration-200 ${
                                    item.href
                                        ? "border-[#E8E4F2] bg-white text-[#3C384B] shadow-[0_3px_12px_rgba(36,28,70,0.05)] hover:-translate-y-0.5 hover:border-[#8C84E8] hover:shadow-[0_8px_20px_rgba(94,86,231,0.10)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5149DA]"
                                        : "cursor-not-allowed border-[#EEEAF5] bg-[#F8F7FB] text-[#8D899B]"
                                }`;

                                if (!item.href) {
                                    return (
                                        <div
                                            key={item.label}
                                            aria-disabled="true"
                                            aria-label={`${item.label}, ${locale === "de" ? "demnächst" : "coming soon"}`}
                                            title={`${item.label} — ${locale === "de" ? "demnächst" : "coming soon"}`}
                                            className={channelClass}
                                        >
                                            {channelContent}
                                        </div>
                                    );
                                }

                                const isExternal = item.href.startsWith("http");
                                const href =
                                    isExternal || item.href.startsWith("mailto:")
                                        ? item.href
                                        : publicPath(locale, item.href);

                                return (
                                    <a
                                        key={item.label}
                                        href={href}
                                        target={isExternal ? "_blank" : undefined}
                                        rel={isExternal ? "noreferrer" : undefined}
                                        aria-label={t(item.label)}
                                        data-contact-channel-active="true"
                                        className={channelClass}
                                    >
                                        {channelContent}
                                    </a>
                                );
                            })}
                        </div>

                        <div className="mt-[34px] flex items-center justify-center gap-[15px] xl:justify-start" data-contact-studio="">
                            <Image
                                src="/images/pixardiaLogoCon.svg"
                                alt={t("Pixardia Studio")}
                                width={48}
                                height={48}
                                className="h-auto w-auto"
                            />

                            <div>
                                <p className="text-sm font-bold uppercase leading-none text-[#6A6A6B]">
                                    {t("Pixardia Studio")}
                                </p>

                                <p className="mt-1 text-xs font-bold leading-snug text-[#54545c]">
                                    {t("full-cycle delivery")}
                                </p>
                            </div>
                        </div>

                        <Image
                            src="/images/astronautAlienContacts.png"
                            data-contact-visual=""
                            alt=""
                            aria-hidden="true"
                            width={247}
                            height={247}
                            className="mt-2.5 h-auto w-full max-w-[247px] object-contain"
                        />

                        <p className="mt-2.5 text-xs font-bold leading-snug text-[#54545c] min-[361px]:text-sm">
                            © {new Date().getFullYear()} {t("Pixardia. All rights reserved.")}</p>
                    </div>

                    <div
                        className="relative w-full max-w-[620px] xl:max-w-none"
                        data-contact-form-wrap=""
                    >
                        <div className="contact-form-orbits" aria-hidden="true">
                            <svg viewBox="0 0 1000 1000" fill="none" focusable="false">
                                <g className="contact-orbit contact-orbit--outer">
                                    <circle cx="500" cy="500" r="480" />
                                    <path d="M500 12v16M972 500h16M500 972v16M12 500h16" />
                                    <circle className="contact-decor__lime" cx="212" cy="116" r="3.5" />
                                    <circle className="contact-decor__satellite" cx="20" cy="500" r="2" />
                                </g>
                                <g className="contact-orbit contact-orbit--inner">
                                    <circle cx="500" cy="500" r="404" />
                                    <circle className="contact-decor__violet" cx="823.2" cy="257.6" r="3" />
                                    <circle className="contact-decor__satellite" cx="500" cy="96" r="2" />
                                </g>
                                <g className="contact-orbit contact-orbit--dotted">
                                    <circle cx="500" cy="500" r="450" strokeDasharray="1 9" strokeLinecap="round" />
                                    <circle className="contact-decor__lime" cx="950" cy="500" r="2.5" />
                                </g>
                                <g className="contact-orbit-registration">
                                    <path d="M76 320h16M84 312v16M866 194h16M874 186v16" />
                                    <text x="98" y="308">X / 006</text>
                                </g>
                            </svg>
                        </div>
                        <Image
                            src="/images/astronautCon.png"
                            data-contact-form-visual=""
                            alt=""
                            aria-hidden="true"
                            width={161}
                            height={161}
                            className="pointer-events-none absolute hidden h-auto object-contain xl:right-[calc(100%-10px)] xl:top-[28%] xl:block xl:w-[26%] xl:max-w-[161px]"
                        />

                        <form
                            data-contact-form=""
                            className="relative w-full border-2 border-[#1e1e1e] bg-white px-4 py-6 text-left shadow-[6px_6px_0_#1e1e1e] sm:p-7 xl:p-[clamp(28px,2.5vw,46px)]"
                            onSubmit={handleSubmit}
                            noValidate
                        >
                            <div className="mb-5 grid gap-5 sm:grid-cols-2">
                                <div
                                    className={fieldWrapperClass}
                                >
                                    <label
                                        className="text-sm font-bold leading-snug text-[#1e1e1e]"
                                        htmlFor="client-name"
                                    >
                                        {text.nameLabel}
                                    </label>

                                    <div className="contact-field-with-icon">
                                        <span className="hidden"><FieldIcon type="user" /></span>
                                        <input
                                            className={inputFieldClass}
                                            id="client-name"
                                            name="name"
                                            required
                                            type="text"
                                            placeholder={
                                                text.namePlaceholder
                                            }
                                            autoComplete="name"
                                            value={form.name}
                                            onChange={
                                                updateTextField
                                            }
                                            aria-invalid={
                                                Boolean(
                                                    errors.name,
                                                )
                                            }
                                            aria-describedby={
                                                errors.name
                                                    ? "client-name-error"
                                                    : undefined
                                            }
                                        />
                                    </div>

                                    {errors.name && (
                                        <p
                                            id="client-name-error"
                                            role="alert"
                                            className="text-xs font-bold text-[#b4232d]"
                                        >
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div
                                    className={fieldWrapperClass}
                                >
                                    <label
                                        className="text-sm font-bold leading-snug text-[#1e1e1e]"
                                        htmlFor="contact-email"
                                    >
                                        {text.emailLabel}
                                    </label>

                                    <div className="contact-field-with-icon">
                                        <span className="hidden"><FieldIcon type="email" /></span>
                                        <input
                                            className={inputFieldClass}
                                            id="contact-email"
                                            name="email"
                                            required
                                            type="email"
                                            placeholder={
                                                text.emailPlaceholder
                                            }
                                            autoComplete="email"
                                            value={form.email}
                                            onChange={
                                                updateTextField
                                            }
                                            aria-invalid={
                                                Boolean(
                                                    errors.email,
                                                )
                                            }
                                            aria-describedby={
                                                errors.email
                                                    ? "contact-email-error"
                                                    : undefined
                                            }
                                        />
                                    </div>

                                    {errors.email && (
                                        <p
                                            id="contact-email-error"
                                            role="alert"
                                            className="text-xs font-bold text-[#b4232d]"
                                        >
                                            {errors.email}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div
                                className={`${fieldWrapperClass} mb-5`}
                            >
                                <label
                                    className="text-sm font-bold leading-snug text-[#1e1e1e]"
                                    htmlFor="project-service"
                                >
                                    {text.serviceLabel}
                                </label>

                                <select
                                    className={inputFieldClass}
                                    id="project-service"
                                    name="serviceCode"
                                    aria-invalid={Boolean(
                                        errors.serviceCode,
                                    )}
                                    aria-describedby={
                                        errors.serviceCode
                                            ? "project-service-error"
                                            : undefined
                                    }
                                    required
                                    value={serviceCode}
                                    onChange={(event) => {
                                        setOverride(event.target.value as ServiceCode);
                                        draftChanged("serviceCode");
                                    }}
                                >
                                    {services.map(
                                        (service) => (
                                            <option
                                                key={
                                                    service.code
                                                }
                                                value={
                                                    service.code
                                                }
                                            >
                                                {
                                                    localized(service
                                                        .title, locale)
                                                }
                                            </option>
                                        ),
                                    )}
                                </select>

                                {errors.serviceCode && (
                                    <p
                                        id="project-service-error"
                                        role="alert"
                                        className="text-xs font-bold text-[#b4232d]"
                                    >
                                        {
                                            errors.serviceCode
                                        }
                                    </p>
                                )}
                            </div>

                            <div
                                className={`${fieldWrapperClass} mb-5`}
                            >
                                <label
                                    className="text-sm font-bold leading-snug text-[#1e1e1e]"
                                    htmlFor="additional-briefing"
                                >
                                    {text.messageLabel}
                                </label>

                                <textarea
                                    className={`${inputFieldClass} min-h-28 resize-y`}
                                    id="additional-briefing"
                                    name="message"
                                    required
                                    placeholder={
                                        text.messagePlaceholder
                                    }
                                    value={form.message}
                                    onChange={
                                        updateTextField
                                    }
                                    aria-invalid={
                                        Boolean(
                                            errors.message,
                                        )
                                    }
                                    aria-describedby={
                                        errors.message
                                            ? "additional-briefing-error"
                                            : undefined
                                    }
                                />

                                {errors.message && (
                                    <p
                                        id="additional-briefing-error"
                                        role="alert"
                                        className="text-xs font-bold text-[#b4232d]"
                                    >
                                        {errors.message}
                                    </p>
                                )}
                            </div>

                            <div
                                className="hidden"
                                aria-hidden="true"
                            >
                                <label htmlFor="contact-website">
                                    {t("website")}
                                </label>

                                <input
                                    id="contact-website"
                                    name="website"
                                    type="text"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={form.website}
                                    onChange={
                                        updateTextField
                                    }
                                />
                            </div>

                            <div className="mb-6">
                                <label className="flex cursor-pointer items-start gap-3 text-left text-sm leading-snug text-[#4e4e55]">
                                    <input
                                        type="checkbox"
                                        id="privacy-accepted"
                                        name="privacyAccepted"
                                        aria-invalid={Boolean(
                                            errors.privacyAccepted,
                                        )}
                                        aria-describedby={
                                            errors.privacyAccepted
                                                ? "privacy-accepted-error"
                                                : undefined
                                        }
                                        required
                                        className="mt-0.5 size-5 shrink-0 accent-[#5149da] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#5149da]"
                                        checked={
                                            form.privacyAccepted
                                        }
                                        onChange={(
                                            event,
                                        ) => {
                                            const privacyAccepted = event.target.checked;
                                            setForm(
                                                (current) => ({
                                                    ...current,
                                                    privacyAccepted,
                                                }),
                                            );
                                            draftChanged("privacyAccepted");
                                        }}
                                    />

                                    <span>
                                        {text.privacy}{" "}
                                        <a
                                            href={publicPath(locale, siteConfig
                                                .links
                                                .privacy)}
                                            aria-label={
                                                t(t("Open privacy policy"))
                                            }
                                            className="font-bold text-[#5149da] underline underline-offset-2 hover:text-[#3e36b8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5149da]"
                                        >
                                            ↗
                                        </a>
                                    </span>
                                </label>

                                {errors.privacyAccepted && (
                                    <p
                                        id="privacy-accepted-error"
                                        role="alert"
                                        className="mt-2 text-left text-xs font-bold text-[#b4232d]"
                                    >
                                        {
                                            errors.privacyAccepted
                                        }
                                    </p>
                                )}
                            </div>

                            <button
                                className="flex min-h-14 w-full items-center justify-between gap-4 bg-[#1e1e1e] px-4 py-3 text-left text-sm font-black uppercase tracking-[0.04em] text-white enabled:hover:bg-[#5149da] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#5149da] disabled:cursor-not-allowed"
                                type="submit"
                                disabled={isInFlight}
                                aria-busy={
                                    status ===
                                    "submitting"
                                }
                            >
                                <span>{status === "submitting" ? text.submitting : text.submit}</span>
                                <span aria-hidden="true" className="text-xl leading-none">→</span>
                            </button>

                            <div
                                className="text-sm font-bold leading-snug [&:not(:empty)]:mt-4"
                                aria-live="polite"
                            >
                                {status === "success" && (
                                    <p
                                        role="status"
                                        className="text-green-700"
                                    >
                                        {text.success}
                                    </p>
                                )}

                                {status === "error" && (
                                    <p
                                        role="alert"
                                        className="text-[#b4232d]"
                                    >
                                        {requestError}
                                    </p>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
