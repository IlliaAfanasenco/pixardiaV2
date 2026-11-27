import { routeLocale } from "@/i18n/server";
import { translator } from "@/i18n/getDictionary";
import type { Metadata } from "next";

import ContactSection from "@/components/ContactSection";
import { contactContextKey, resolveContactPrefill, type ContactQuery } from "@/features/contact/contactPrefill";
import { contactPrefillCatalog } from "@/features/contact/contactPrefillCatalog.server";
import { createPageMetadata } from "@/lib/seo";

type ContactPageProps = {
    params: Promise<{ locale: string }>;
    searchParams: Promise<ContactQuery>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const locale = await routeLocale(params);
    const t = translator(locale);
    return createPageMetadata({
    title: t("Start a Project"),
    description:
        t("Tell Pixardia about your business, project goals and required digital product to receive a clear next-step review."),
    path: "/contact",

        locale,
    });
}

export default async function ContactPage({
                                              params,
                                              searchParams,
                                          }: ContactPageProps) {
    const locale = await routeLocale(params);
    const t = translator(locale);
    const query = await searchParams;
    const { serviceCode } = resolveContactPrefill(query, contactPrefillCatalog);

    return (
        <>
            <h1 className="sr-only">
                {t("Start a project with Pixardia")}</h1>

            <ContactSection
                defaultServiceCode={serviceCode}
                prefillContextKey={contactContextKey(query)}
            />
        </>
    );
}
