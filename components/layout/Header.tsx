"use client";
import { publicPath } from "@/i18n/navigation";
import { useI18n } from "@/i18n/LocaleProvider";

import LanguageSwitcher from "./LanguageSwitcher";
import { MobileMenu } from "@/components/mobile/MobileHeader";
import { isLocaleHome } from "@/i18n/navigation";
import Image from "next/image";
import Link from "next/link";
import {
    type MouseEvent,
    useEffect, useRef,
    useState,
} from "react";

import { siteConfig } from "@/config/site";
import {useGSAP} from "@gsap/react";
import {gsap} from "gsap/gsap-core";


export default function Header() {
    const { t, locale } = useI18n();
    const [isCompact, setIsCompact] = useState(false);
    const starRef = useRef<HTMLImageElement>(null);

    useGSAP(() => {
        if (!starRef.current) return;

        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
            gsap.to(starRef.current, {
                scale: 1.15,
                rotation: 45,
                duration: 1.2,
                ease: "sine.inOut",
                repeat: -1,
                yoyo: true,
            });
        });

        return () => media.revert();
    });

    useEffect(() => {
        let animationFrame = 0;

        const updateHeader = () => {
            window.cancelAnimationFrame(animationFrame);

            animationFrame = window.requestAnimationFrame(() => {
                setIsCompact(window.scrollY > 40);
            });
        };

        updateHeader();
        window.addEventListener("scroll", updateHeader, {
            passive: true,
        });

        return () => {
            window.cancelAnimationFrame(animationFrame);
            window.removeEventListener("scroll", updateHeader);
        };
    }, []);


    function handleHomeClick(
        event: MouseEvent<HTMLAnchorElement>,
    ): void {
        if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
        ) {
            return;
        }

        if (!isLocaleHome(window.location.pathname)) {
            return;
        }

        const cinematicRuntime = document.querySelector(
            '[data-cinematic-runtime="ready"]',
        );

        if (!cinematicRuntime) {
            return;
        }

        event.preventDefault();

        window.dispatchEvent(
            new CustomEvent("pixardia:navigate-target", {
                detail: {
                    target: "hero",
                },
            }),
        );
    }

    return (
        <header
            className="sticky top-0 z-[60] w-full border-b border-black/[0.04] bg-white/95"
            data-site-header=""
            data-compact={isCompact ? "true" : "false"}
        >
            <div
                className={`site-container flex items-center justify-between transition-[padding,gap] duration-300 ease-out ${
                    isCompact
                        ? "gap-3 py-2 sm:py-2.5 lg:gap-4"
                        : "gap-4 py-5 lg:gap-6"
                }`}
            >
                <Link
                    href={publicPath(locale, `${siteConfig.links.home}#hero`)}
                    aria-label={t("Pixardia home")}
                    onClick={handleHomeClick}
                    className={`flex flex-col items-start no-underline transition-[gap] duration-300 ease-out sm:flex-row sm:items-center ${
                        isCompact
                            ? "gap-0.5 sm:gap-2"
                            : "gap-1.5 sm:gap-3"
                    }`}
                >
                    <span
                        className={`[font-family:var(--font-archivo)] font-black leading-none tracking-[-0.04em] text-[#1E1E1E] transition-[font-size] duration-300 ease-out ${
                            isCompact
                                ? "text-[22px] sm:text-2xl"
                                : "text-[clamp(24px,3vw,32px)]"
                        }`}
                    >
                        PIXARDIA
                    </span>

                    <span
                        className={`[font-family:var(--font-archivo)] font-bold uppercase leading-none text-[#C0BEBE] transition-[font-size] duration-300 ease-out ${
                            isCompact
                                ? "text-[10px] sm:text-xs"
                                : "text-[clamp(12px,1.5vw,16px)]"
                        }`}
                    >
                        {t("digital studio")}
                        </span>
                </Link>

                <MobileMenu />

                <div className="hidden shrink-0 items-center justify-end gap-3 md:flex sm:gap-4 lg:gap-6">
                    <LanguageSwitcher />
                    <Image
                        ref={starRef}
                        src="/icons/star.svg"
                        alt=""
                        width={36}
                        height={36}
                        aria-hidden="true"
                        className={`hidden transition-[width,height] duration-300 ease-out lg:block ${
                            isCompact
                                ? "lg:size-7"
                                : "lg:size-9"
                        }`}
                        priority
                    />

                    <Image
                        src="/icons/line.svg"
                        alt=""
                        width={70}
                        height={1}
                        aria-hidden="true"
                        className={`hidden h-auto transition-[width] duration-300 ease-out lg:block ${
                            isCompact
                                ? "lg:w-[52px]"
                                : "lg:w-[70px]"
                        }`}
                    />

                    <Link
                        href={publicPath(locale, siteConfig.links.contact)}
                        className={`whitespace-nowrap [font-family:var(--font-archivo)] font-bold uppercase leading-none tracking-[0.03em] text-[#1E1E1E] no-underline transition-[font-size,opacity] duration-300 ease-out hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E1E1E] ${
                            isCompact
                                ? "text-[11px] sm:text-[13px]"
                                : "text-[clamp(12px,1.5vw,16px)]"
                        }`}
                    >
                        {t("start project")}
                    </Link>
                </div>
            </div>
        </header>
    );
}
