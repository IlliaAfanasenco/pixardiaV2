import { publicPath } from "@/i18n/navigation";
import type { SiteLocale } from "@/i18n/config";
import { translator } from "@/i18n/getDictionary";
import Image from "next/image";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import styles from "./footer.module.css";

type FooterLink = {
    label: string;
    href: string;
};

type ContactItem = {
    label: string;
    value: string;
    href?: string;
    isExternal?: boolean;
    isStatus?: boolean;
};

const sections: FooterLink[] = [
    {
        label: "Services",
        href: siteConfig.links.services,
    },
    {
        label: "Process",
        href: "/#crafting-structure",
    },
    {
        label: "Expertise",
        href: "/#neural-system",
    },
    {
        label: "Work",
        href: "/#projects",
    },
    {
        label: "Contact",
        href: siteConfig.links.contact,
    },
];

const exploreLinks: FooterLink[] = [
    {
        label: "Websites",
        href: "/services/business-website",
    },
    {
        label: "Web applications",
        href: "/services/web-application",
    },
    {
        label: "E-commerce",
        href: "/services/ecommerce",
    },
    {
        label: "AI & automation",
        href: "/services/ai-automation",
    },
    {
        label: "Support",
        href: "/services/maintenance-support",
    },
];

const primarySocial = siteConfig.socialLinks[0];

const websiteHost = new URL(siteConfig.url).hostname.replace(
    /^www\./,
    "",
);

const contacts: ContactItem[] = [
    {
        label: "E-mail",
        value:
            siteConfig.contact.email ||
            "Open contact form",
        href:
            siteConfig.contact.email
                ? `mailto:${siteConfig.contact.email}`
                : siteConfig.links.contact,
    },
    primarySocial
        ? {
            label: primarySocial.label,
            value: "Open channel",
            href: primarySocial.href,
            isExternal: true,
        }
        : {
            label: "Website",
            value: websiteHost,
            href: siteConfig.url,
            isExternal: true,
        },
    {
        label: "Location",
        value: "Germany / Worldwide",
    },
    {
        label: "Status",
        value: "Available for selected projects",
        isStatus: true,
    },
];

const legalLinks: FooterLink[] = [
    {
        label: "Privacy",
        href: siteConfig.links.privacy,
    },
    {
        label: "Imprint",
        href: siteConfig.links.imprint,
    },
];

export default function Footer({ locale, backToTopHref = "#top", variant = "responsive" }: { locale: SiteLocale; backToTopHref?: string; variant?: "responsive" | "mobile" }) {
    const t = translator(locale);
    const currentYear = new Date().getFullYear();

    return (
        <footer className={`${styles.footer} ${variant === "mobile" ? styles.mobile : ""} w-full overflow-visible bg-white py-5 md:py-5`} data-site-footer="">
            <div className="site-container">
                <div className="grid grid-cols-1 justify-items-center gap-10 text-center md:grid-cols-2 md:items-start md:gap-x-8 md:gap-y-12 xl:grid-cols-[1.5fr_0.8fr_0.8fr_1.2fr] xl:justify-items-stretch xl:gap-20 xl:text-left" data-footer-grid="">
                    <div className="flex w-full max-w-[280px] flex-col items-center md:max-w-[300px] xl:min-h-[230px] xl:max-w-none xl:items-start" data-footer-brand="">
                        <Link
                            href={publicPath(locale, siteConfig.links.home)}
                            aria-label={t("Pixardia home")}
                            className="transition duration-300 hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E56E7]"
                        >
                            <Image
                                src="/images/pixardia-logo-footer.png"
                                alt={t("Pixardia logo")}
                                width={202}
                                height={58}
                                className="h-auto w-[101px] sm:w-[202px] md:w-[101px]"
                            />
                        </Link>

                        <p className="mt-6 max-w-[430px] text-sm font-medium uppercase leading-[1.3] tracking-[0.03em] text-[#737378] md:text-base md:leading-[1.2]">
                            {t("We create digital products that combine strategy, distinctive design and reliable engineering.")}
                        </p>

                        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row xl:mt-auto xl:gap-10">
                            <Link
                                href={backToTopHref}
                                aria-label={t("Back to top")}
                                className="flex h-11 w-full items-center justify-center border border-[#1E1E1E] text-xl leading-none text-[#1E1E1E] no-underline transition duration-300 hover:bg-[#1E1E1E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E56E7] active:translate-y-px sm:w-[50px]"
                            >
                                ↑
                            </Link>

                            <Link
                                href={publicPath(locale, siteConfig.links.contact)}
                                className="flex h-11 flex-1 items-center justify-center border border-[#1E1E1E] px-3 text-sm font-bold uppercase text-[#1E1E1E] no-underline transition duration-300 hover:border-[#5E56E7] hover:bg-[#5E56E7] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E56E7] active:translate-y-px md:text-base"
                            >
                                {t("Start a project")}
                            </Link>
                        </div>
                    </div>

                    <FooterNav locale={locale}
                               title={t("Explore")}
                               items={sections}
                    />

                    <FooterNav locale={locale}
                               title={t("Capabilities")}
                               items={exploreLinks}
                    />

                    <div className="w-full max-w-[280px] md:col-span-1 md:max-w-[300px] xl:col-span-1 xl:max-w-none" data-footer-contact="">
                        <p className="text-base font-medium uppercase leading-[1.2] tracking-[0.03em] text-[#737378]">
                            {t("Have a project in mind?")}
                        </p>

                        <div className="mt-6 grid grid-cols-1 gap-2 sm:mt-7 sm:gap-2 md:mt-8 lg:gap-3 xl:mt-[34px] xl:grid-cols-2">
                            {contacts.map((item) => (
                                <div
                                    key={item.label}
                                    className="group flex h-[46px] min-w-0 flex-col justify-center gap-0.5 border border-[#1E1E1E] px-1.5 py-1 text-center transition duration-300 hover:border-[#5E56E7] sm:h-[48px] md:h-[50px] lg:h-[52px] xl:h-[58px] xl:gap-1 xl:px-2 xl:py-[7px]"
                                >
                                    <svg className={styles.contactIcon} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                                        {item.isStatus ? <circle cx="12" cy="12" r="5" fill="#49B934" stroke="none" />
                                            : item.label === "E-mail" ? <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>
                                            : item.label === "Location" ? <><path d="M19 10c0 6-7 12-7 12S5 16 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.5" /></>
                                            : <><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M12 17v4M8 21h8" /></>}
                                    </svg>
                                    <span className="text-[11px] font-medium uppercase leading-[1.2] tracking-[0.03em] text-[#737378] transition-colors duration-300 group-hover:text-[#8E89E8] sm:text-xs xl:text-sm">
                                        {t(item.label)}
                                    </span>

                                    {item.href ? (
                                        <a
                                            href={publicPath(locale, item.href)}
                                            target={
                                                item.isExternal
                                                    ? "_blank"
                                                    : undefined
                                            }
                                            rel={
                                                item.isExternal
                                                    ? "noreferrer"
                                                    : undefined
                                            }
                                            className="truncate text-[11px] font-bold leading-[1.2] tracking-[0.03em] text-black no-underline transition duration-300 hover:text-[#5E56E7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E56E7] sm:text-xs xl:text-sm"
                                        >
                                            {t(item.value)}
                                        </a>
                                    ) : (
                                        <strong
                                            className={`truncate text-[11px] font-bold leading-[1.2] tracking-[0.03em] sm:text-xs xl:text-sm ${
                                                item.isStatus
                                                    ? "text-[#28764F]"
                                                    : "text-black"
                                            }`}
                                        >
                                            {t(item.value)}
                                        </strong>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-12 border-b border-black md:mt-[68px]" data-footer-rule="" />

                <div className="mt-6 flex flex-col items-center gap-6 text-center xl:flex-row xl:items-start xl:justify-between xl:gap-10 xl:text-left" data-footer-legal="">
                    <p className="text-sm font-medium uppercase leading-[1.2] tracking-[0.03em] text-[#737378] md:text-base">
                        {t("Clear scope. Controlled delivery.")}
                        {locale === "de" ? " " : " // "}
                        {t("Production-ready results.")}
                    </p>

                    <div className="flex flex-col items-center gap-6 md:flex-row md:justify-center md:gap-10 xl:justify-end xl:gap-[43px]">
                        <nav
                            className="flex flex-wrap justify-center gap-5 text-sm font-bold uppercase leading-[1.2] tracking-[0.03em] text-black md:gap-[45px] md:text-base"
                            aria-label={t("Legal links")}
                        >
                            {legalLinks.map((item) => (
                                <Link
                                    key={item.href}
                                    href={publicPath(locale, item.href)}
                                    className="whitespace-nowrap text-inherit no-underline transition duration-300 hover:text-[#5E56E7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E56E7]"
                                >
                                    {t(item.label)}
                                </Link>
                            ))}
                        </nav>

                        <p className="text-sm font-medium uppercase leading-[1.2] tracking-[0.03em] text-[#737378] md:text-base">
                            © {currentYear} {siteConfig.name}{t(". All rights reserved.")}</p>
                    </div>
                </div>

                <div className="relative mt-10 flex min-h-[140px] items-center justify-center overflow-visible md:mt-12 xl:min-h-[240px]" data-footer-wordmark="">
                    <Image
                        src="/images/alienFooter.png"
                        alt=""
                        aria-hidden="true"
                        width={70}
                        height={70}
                        data-footer-alien=""
                        className="pointer-events-none absolute hidden h-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.12)] xl:left-1/2 xl:top-[9%] xl:block xl:w-[clamp(38px,5vw,70px)] xl:-translate-x-[440px]"
                    />

                    <Link
                        href={publicPath(locale, siteConfig.links.home)}
                        aria-label={t("Pixardia home")}
                        className="text-[clamp(52px,17vw,200px)] font-black uppercase leading-[1.2] tracking-[-0.03em] text-[#1E1E1E] no-underline transition duration-500 hover:tracking-[-0.015em]"
                    >
                        Pixardia
                    </Link>

                    <Image
                        src="/images/astronautNewFooter.png"
                        alt=""
                        aria-hidden="true"
                        width={230}
                        height={230}
                        data-footer-astronaut=""
                        className="pointer-events-none absolute -z-10 hidden h-auto object-contain min-[1261px]:right-0 min-[1261px]:top-[1%] min-[1261px]:block min-[1261px]:w-[clamp(100px,16vw,230px)]"
                    />
                </div>

                <div className="flex flex-col gap-2.5 text-center text-sm font-medium uppercase leading-[1.2] tracking-[0.03em] text-[#737378] md:flex-row md:justify-between md:gap-6 md:text-base" data-footer-bottom="">
                    <p>{t("Full-cycle digital studio")}</p>
                    <p>{t("Available for selected projects")}</p>
                </div>
            </div>
        </footer>
    );
}

type FooterNavProps = {
    locale: SiteLocale;
    title: string;
    items: FooterLink[];
};

function FooterNav({ locale,
                       title,
                       items,
                   }: FooterNavProps) {
    const t = translator(locale);
    return (
        <nav
            className="flex w-full max-w-[280px] flex-col items-center gap-8 md:max-w-[300px] xl:max-w-none xl:items-start xl:gap-[34px]"
            aria-label={title}
            data-footer-nav=""
        >
            <p className="text-base font-medium uppercase leading-[1.2] tracking-[0.03em] text-[#737378]">
                {title}
            </p>

            <ul className="flex flex-col gap-4 text-base font-bold uppercase leading-[1.2] tracking-[0.03em] text-[#1E1E1E]">
                {items.map((item) => (
                    <li key={item.href}>
                        <Link
                            href={publicPath(locale, item.href)}
                            className="inline-flex text-inherit no-underline transition duration-300 hover:translate-x-1 hover:text-[#5E56E7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E56E7]"
                        >
                            {t(item.label)}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
