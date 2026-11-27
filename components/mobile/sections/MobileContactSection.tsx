"use client";

import FieldIcon from "@/components/ContactFieldIcon";
import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { siteConfig } from "@/config/site";
import { ContactApiError } from "@/features/contact/contactApi";
import {
    contactContextKey,
    contactQueryChangeEvent,
    mobileProjectCategories,
    readContactQuery,
    resolveContactPrefill,
    selectMobileCategory,
    type ContactPrefillCatalog,
    type MobileProjectCategory,
} from "@/features/contact/contactPrefill";
import { useContactSelection } from "@/features/contact/useContactSelection";
import { useContactSubmission } from "@/features/contact/useContactSubmission";
import { useI18n } from "@/i18n/LocaleProvider";
import { publicPath } from "@/i18n/navigation";
import { leadSchema, type LeadInput } from "@/lib/validators/lead";
import styles from "./MobileContactSection.module.css";

type FormState = {
    name: string;
    email: string;
    message: string;
    privacyAccepted: boolean;
    website: string;
};
type FieldErrors = Partial<Record<keyof LeadInput, string>>;
const initialForm: FormState = { name: "", email: "", message: "", privacyAccepted: false, website: "" };

function subscribeToContactQuery(onChange: () => void) {
    window.addEventListener("popstate", onChange);
    window.addEventListener(contactQueryChangeEvent, onChange);
    return () => {
        window.removeEventListener("popstate", onChange);
        window.removeEventListener(contactQueryChangeEvent, onChange);
    };
}
function getContactSnapshot() {
    return window.location.search;
}
function getServerSnapshot() { return ""; }

export default function MobileContactSection({ catalog }: { catalog: ContactPrefillCatalog }) {
    const { locale, dictionary, t } = useI18n();
    const copy = dictionary.mobileContact;
    const text = dictionary.contact;
    const id = useId();
    const search = useSyncExternalStore(subscribeToContactQuery, getContactSnapshot, getServerSnapshot);
    const query = readContactQuery(new URLSearchParams(search));
    const prefill = resolveContactPrefill(query, catalog);
    const { generation, selection, setOverride } = useContactSelection(contactContextKey(query), prefill);
    const [form, setForm] = useState(initialForm);
    const { errors, status, requestError, hasPendingRequest, isInFlight, draftChanged, showValidationErrors, submit } =
        useContactSubmission<keyof FieldErrors>(`${generation}:${locale}:${prefill.serviceCode}:${prefill.mobileCategory}`);
    const isSubmitting = status === "submitting";
    const { mobileCategory: selectedType, serviceCode: selectedServiceCode } = selection;
    // Keep the exact mobile choice without adding fields to the existing API contract.
    const messagePrefix = `${copy.projectTypeLabel} ${copy.projectTypes[selectedType]}\n\n`;

    function updateForm(patch: Partial<FormState>) {
        setForm((current) => ({ ...current, ...patch }));
        draftChanged(...Object.keys(patch) as (keyof FormState)[]);
    }

    function changeCategory(category: MobileProjectCategory) {
        setOverride(selectMobileCategory(prefill, category));
        draftChanged("serviceCode");
    }

    function localizeErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
        const result: FieldErrors = {};
        for (const issue of issues) {
            const field = issue.path[0] as keyof LeadInput;
            if (!Object.hasOwn(leadSchema.shape, field) || result[field]) continue;
            result[field] = field === "serviceCode" ? t("Please select a project type")
                : Object.hasOwn(dictionary.ui, issue.message) ? t(issue.message) : t("Please check this field");
        }
        return result;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (hasPendingRequest()) return;
        const parsed = leadSchema.safeParse({
            name: form.name, email: form.email, message: form.message,
            serviceCode: selectedServiceCode, language: locale,
            privacyAccepted: form.privacyAccepted, website: form.website,
        });
        if (!parsed.success) {
            showValidationErrors(localizeErrors(parsed.error.issues));
            return;
        }
        const payload = leadSchema.safeParse({ ...parsed.data, message: messagePrefix + parsed.data.message });
        if (!payload.success) {
            showValidationErrors(localizeErrors(payload.error.issues));
            return;
        }
        await submit(payload.data, () => {
            setForm(initialForm);
            setOverride(null);
        }, (error) => {
            const fields = error instanceof ContactApiError ? error.fields : undefined;
            const issues = Object.entries(fields ?? {}).flatMap(([field, messages]) =>
                messages?.[0] ? [{ path: [field], message: messages[0] }] : []);
            return {
                errors: localizeErrors(issues),
                requestError: error instanceof ContactApiError && error.status === 429 ? text.rateLimit : text.error,
            };
        });
    }

    return (
        <section id="contact" data-mobile-section="contact" aria-labelledby={`${id}-title`} className={styles.section}>
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <h2 id={`${id}-title`} className={styles.title}>
                <span>{copy.titleLine1}</span>
                <span>{copy.titleLine2}</span>
                <span>{copy.titleLine3}</span>
            </h2>
            <p className={styles.description}>{copy.description}</p>
            <form className={styles.form} onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
                <div className={styles.field}>
                    <label htmlFor={`${id}-name`}>{text.nameLabel}</label>
                    <div className={styles.inputWrap}>
                        <FieldIcon type="user" />
                        <input id={`${id}-name`} name="name" type="text" autoComplete="name" required maxLength={80}
                            placeholder={copy.namePlaceholder} value={form.name} disabled={isSubmitting}
                            onChange={(event) => updateForm({ name: event.target.value })}
                            aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${id}-name-error` : undefined} />
                    </div>
                    {errors.name && <p id={`${id}-name-error`} role="alert" className={styles.error}>{errors.name}</p>}
                </div>
                <div className={styles.field}>
                    <label htmlFor={`${id}-email`}>{text.emailLabel}</label>
                    <div className={styles.inputWrap}>
                        <FieldIcon type="email" />
                        <input id={`${id}-email`} name="email" type="email" autoComplete="email" autoCapitalize="none" required maxLength={254}
                            placeholder={copy.emailPlaceholder} value={form.email} disabled={isSubmitting}
                            onChange={(event) => updateForm({ email: event.target.value })}
                            aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? `${id}-email-error` : undefined} />
                    </div>
                    {errors.email && <p id={`${id}-email-error`} role="alert" className={styles.error}>{errors.email}</p>}
                </div>
                <fieldset role="radiogroup" aria-labelledby={`${id}-project-label`} className={styles.projectTypes} disabled={isSubmitting}
                    aria-invalid={Boolean(errors.serviceCode)} aria-describedby={errors.serviceCode ? `${id}-service-error` : undefined}>
                    <legend id={`${id}-project-label`}>{copy.projectTypeLabel}</legend>
                    <div className={styles.options}>
                        {mobileProjectCategories.map((type) => (
                            <label key={type} className={styles.option}>
                                <input type="radio" name="projectType" value={type} required checked={selectedType === type}
                                    onChange={() => changeCategory(type)} />
                                <FieldIcon type={type} />
                                <span>{copy.projectTypes[type]}</span>
                            </label>
                        ))}
                    </div>
                    {errors.serviceCode && <p id={`${id}-service-error`} role="alert" className={styles.error}>{errors.serviceCode}</p>}
                </fieldset>
                <div className={styles.field}>
                    <label htmlFor={`${id}-message`}>{copy.messageLabel}</label>
                    <textarea id={`${id}-message`} name="message" required rows={5} maxLength={3000 - messagePrefix.length}
                        placeholder={copy.messagePlaceholder} value={form.message} disabled={isSubmitting}
                        onChange={(event) => updateForm({ message: event.target.value })}
                        aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? `${id}-message-error` : undefined} />
                    {errors.message && <p id={`${id}-message-error`} role="alert" className={styles.error}>{errors.message}</p>}
                </div>
                <p className={styles.privacyNote}><FieldIcon type="shield" /><span>{copy.privacyNote}</span></p>
                <div className={styles.honeypot} aria-hidden="true">
                    <label htmlFor={`${id}-website`}>{t("website")}</label>
                    <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website}
                        onChange={(event) => updateForm({ website: event.target.value })} />
                </div>
                <div>
                    <div className={styles.consent}>
                        <label htmlFor={`${id}-privacy`}>
                            <input id={`${id}-privacy`} name="privacyAccepted" type="checkbox" required checked={form.privacyAccepted} disabled={isSubmitting}
                                onChange={(event) => updateForm({ privacyAccepted: event.target.checked })}
                                aria-invalid={Boolean(errors.privacyAccepted)} aria-describedby={errors.privacyAccepted ? `${id}-privacy-error` : undefined} />
                            <span>{text.privacy}</span>
                        </label>
                        <a href={publicPath(locale, siteConfig.links.privacy)} aria-label={t("Open privacy policy")}>↗</a>
                    </div>
                    {errors.privacyAccepted && <p id={`${id}-privacy-error`} role="alert" className={styles.error}>{errors.privacyAccepted}</p>}
                </div>
                <button type="submit" disabled={isInFlight} aria-busy={isSubmitting} className={styles.submit}>
                    <span>{isSubmitting ? copy.submitting : copy.submit}</span>
                    <span aria-hidden="true">→</span>
                </button>
                {status === "success" && <p role="status" className={styles.success}>{text.success}</p>}
                {status === "error" && <p role="alert" className={styles.error}>{requestError}</p>}
            </form>
        </section>
    );
}
