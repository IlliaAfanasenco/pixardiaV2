import FieldIcon from "@/components/ContactFieldIcon";
import { getServiceByCode } from "@/content/services";
import { localized } from "@/i18n/localized";
import { publicPath } from "@/i18n/navigation";
import type { SiteLocale } from "@/i18n/config";
import { translator } from "@/i18n/getDictionary";
import Image from "next/image";
import Link from "next/link";

import { siteConfig } from "@/config/site";

const cards = [
    {
        title: "BUSINESS",
        titleSecond: "WEBSITES",
        serviceCode: "BUSINESS_WEBSITE",
        outcome: "TRUST & ENQUIRIES",
        icon: "web",
    },
    {
        title: "WEB",
        titleSecond: "APPLICATIONS",
        serviceCode: "WEB_APPLICATION",
        outcome: "WORKFLOW READY",
        icon: "apps",
    },
    {
        title: "AI &",
        titleSecond: "AUTOMATION",
        serviceCode: "AI_AUTOMATION",
        outcome: "EFFICIENCY BUILT",
        icon: "automation",
    },
    {
        title: "SUPPORT &",
        titleSecond: "DEVELOPMENT",
        serviceCode: "MAINTENANCE_SUPPORT",
        outcome: "LONG-TERM VALUE",
        icon: "shield",
    },
] as const;

const deliverySteps = [
    {
        icon: "/icons/arrowGreenProd.svg",
        text: "Define the scope around your business goals.",
    },
    {
        icon: "/icons/arrowBlueProd.svg",
        text: "Design and build around real user workflows.",
    },
    {
        icon: "/icons/arrowGreyProd.svg",
        text: "Plan the launch and ongoing support.",
    },
] as const;

type ProductCardProps = {
    locale: SiteLocale;
    title: string;
    titleSecond: string;
    text: string;
    outcome: string;
    icon: "web" | "apps" | "automation" | "shield";
    deliverables: readonly string[];
};

function ProductCard({
    locale,
    title,
    titleSecond,
    text,
    outcome,
    icon,
    deliverables,
}: ProductCardProps) {
    const t = translator(locale);
    return (
        <article
            className="relative flex min-w-0 flex-col border border-[#cac8c4] bg-[#faf9f7] p-5 md:p-6"
            data-cinematic-product-card=""
        >
            <div className="product-card-icon hidden" aria-hidden="true">
                <FieldIcon type={icon} />
            </div>

            <h3 className="text-[clamp(1.125rem,1.6vw,1.625rem)] font-black uppercase leading-[1.08] tracking-[-0.025em] text-[#1e1e1e] [overflow-wrap:anywhere]">
                {t(title)}
                <br />
                {t(titleSecond)}
            </h3>

            <p className="max-w-[46ch] pt-3 text-sm leading-[1.5] text-[#4e4e55]">
                {text}
            </p>

            <ul className="product-deliverables hidden">
                {deliverables.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <div className="mt-auto pt-4">
                <p className="border-t border-[#d6d2df] pt-3 text-xs font-bold leading-snug tracking-[0.035em] text-[#5149da]">
                    {t(outcome)}
                </p>
            </div>
        </article>
    );
}

function ProductSystemPanel({ locale }: { locale: SiteLocale }) {
    const t = translator(locale);
    return (
        <div
            className="border-b-[5px] border-r-[10px] border-[#4F46E5] bg-[#101111] md:col-span-2 xl:col-span-3"
            data-cinematic-element="product-system"
        >
            <div className="flex h-full flex-col px-5 py-6 md:px-8">
                <h3 className="border-b border-white/25 pb-3 text-lg font-bold leading-tight text-white">
                    {t("Full-cycle delivery system")}
                </h3>
                <ul className="mt-4 grid gap-2.5">
                    {deliverySteps.map((step) => (
                        <li key={step.text} className="flex items-start gap-3 text-sm leading-[1.45] text-[#e4e3e7]">
                            <Image
                                src={step.icon}
                                alt=""
                                aria-hidden="true"
                                width={14}
                                height={14}
                                className="mt-0.5 shrink-0"
                            />

                            <p>{t(step.text)}</p>
                        </li>
                    ))}
                </ul>

                <div className="mt-auto grid gap-3 pt-5 sm:grid-cols-2">
                    <Link
                        href={publicPath(locale, siteConfig.links.services)}
                        className="flex min-h-11 items-center justify-center border border-white/55 px-3 py-2 text-center text-xs font-bold uppercase tracking-[0.045em] text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white"
                    >
                        {t("view capabilities →")}
                    </Link>

                    <Link
                        href={publicPath(locale, siteConfig.links.contact)}
                        className="flex min-h-11 items-center justify-center bg-[#5149da] px-3 py-2 text-center text-xs font-bold uppercase tracking-[0.045em] text-white hover:bg-[#3e36b8] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white"
                    >
                        {t("discuss your project →")}
                    </Link>
                </div>
            </div>
        </div>
    );
}

function ProductHandoff({ locale }: { locale: SiteLocale }) {
    const t = translator(locale);
    return (
        <div
            className="flex min-w-0 flex-col justify-center gap-3 border border-[#d6d2df] border-t-2 border-t-[#5149da] bg-[#f5f3fa] p-5 md:col-span-2 xl:col-span-1"
            data-cinematic-element="product-status"
        >
            <h3 className="text-base font-black uppercase leading-[1.15] text-[#1e1e1e]">
                {t("Launch & handoff")}
            </h3>

            <p className="max-w-[38ch] text-sm leading-[1.5] text-[#4e4e55]">
                {t("Agree on what your team will manage after launch and where you’ll need ongoing support.")}
            </p>

        </div>
    );
}

export default function ProductSection({ locale }: { locale: SiteLocale }) {
    const t = translator(locale);
    return (
        <section
            id="process"
            className="w-full overflow-visible py-16 md:py-24"
            aria-labelledby="product-lifecycle-title"
            data-story-section="product-process"
            data-story-step="4"
            data-cinematic-scene="product"
            data-motion="fade-up"
            data-motion-state="pending"
        >
            <div className="product-wide-decor" aria-hidden="true">
                <div className="product-orbital-window">
                    <svg className="product-orbital-field" viewBox="0 0 1000 1000" fill="none" focusable="false">
                        <g className="product-orbit product-orbit--outer">
                            <circle cx="500" cy="500" r="480" />
                            <path d="M500 12v16M972 500h16M500 972v16M12 500h16" />
                            <circle className="product-decor__lime" cx="20" cy="500" r="3.5" />
                            <circle className="product-decor__violet" cx="980" cy="500" r="3" />
                        </g>
                        <g className="product-orbit product-orbit--inner">
                            <circle cx="500" cy="500" r="404" />
                            <circle className="product-decor__satellite" cx="904" cy="500" r="2" />
                            <circle className="product-decor__satellite" cx="96" cy="500" r="2" />
                        </g>
                        <g className="product-orbit product-orbit--dotted">
                            <circle cx="500" cy="500" r="450" strokeDasharray="1 9" strokeLinecap="round" />
                            <circle className="product-decor__lime" cx="950" cy="500" r="2.5" />
                        </g>
                        <g className="product-registration">
                            <path d="M76 492h16M84 484v16M864 214h12M870 208v12" />
                            <text x="98" y="480">X / 004</text>
                        </g>
                    </svg>
                </div>

                <div className="product-editorial-rail">
                    <span>04 / 06</span>
                    <span className="product-editorial-rail__line" />
                    <span className="product-editorial-rail__vertical">CREATIVITY × TECHNOLOGY</span>
                    <span className="product-editorial-rail__indicator" />
                    <span className="product-editorial-rail__coordinate">+ &nbsp; Y / 004</span>
                </div>

                <svg className="product-edge-geometry" viewBox="0 0 160 160" fill="none" focusable="false">
                    <path d="M12 20h40l68 68v60M46 14v12M114 142h12M12 148h16M20 140v16" />
                    <path d="M8 112a104 104 0 0 1 104-104" strokeDasharray="1 8" />
                    <circle cx="120" cy="88" r="2" />
                </svg>
            </div>
            <div
                className="site-container"
                data-cinematic-layer=""
            >
                <p
                    className="text-xs font-bold uppercase tracking-[0.03em] text-[#5149da]"
                    data-cinematic-element="product-kicker"
                >
                    {t("04 / WHAT WE BUILD")}
                </p>

                <div
                    className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10"
                    data-cinematic-element="product-heading"
                >
                    <h2
                        id="product-lifecycle-title"
                        className="flex flex-col text-[clamp(44px,7vw,94px)] font-black uppercase leading-[0.9] tracking-[-0.03em]"
                    >
                        <span className="text-[#1E1E1E]">
                            {t("Digital")}
                            </span>

                        <span className="text-[#5149da]">
                            {t("Products")}
                            </span>
                    </h2>

                    <p className="max-w-[38ch] text-base leading-[1.5] text-[#4e4e55]">
                        {t("Custom digital solutions designed to solve specific business problems and support long-term growth.")}
                    </p>
                </div>

                <div
                    className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:mt-16 xl:grid-cols-4"
                    data-cinematic-element="product-grid"
                >
                    {cards.map(({ serviceCode, ...card }) => {
                        const service = getServiceByCode(serviceCode)!;
                        return (
                            <ProductCard
                                key={serviceCode}
                                locale={locale}
                                {...card}
                                text={localized(service.shortDescription, locale)}
                                deliverables={localized(service.deliverables, locale).slice(0, 2)}
                            />
                        );
                    })}

                    <ProductSystemPanel locale={locale} />
                    <ProductHandoff locale={locale} />
                </div>

                <div
                    className="mt-8 border-t border-[#d6d2df]"
                    data-cinematic-element="product-footer"
                    aria-hidden="true"
                />
            </div>
        </section>
    );
}
