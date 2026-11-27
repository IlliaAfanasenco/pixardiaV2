"use client"
import { publicPath } from "@/i18n/navigation";
import { useI18n } from "@/i18n/LocaleProvider";

import Image from "next/image";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import {useRef} from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import HeroFrameAnimation from "@/components/HeroFrameAnimation";
import { useHeroScrollScene } from "@/components/useHeroScrollScene";
import styles from "./HeroSection.module.css";

export default function HeroSection() {
    const { t, locale } = useI18n();
    const orbitRef = useRef<HTMLDivElement>(null);
    const rotatingElementRef = useRef<HTMLImageElement>(null);
    const charactersRef = useRef<HTMLCanvasElement>(null);
    const scrollProgressRef = useRef<HTMLDivElement>(null);
    const sectionRef = useRef<HTMLElement>(null);

    useHeroScrollScene(sectionRef);


    useGSAP(() => {
        const characters = charactersRef.current;

        if (!characters) return;

        const media = gsap.matchMedia();

        media.add(
            "(prefers-reduced-motion: no-preference)",
            () => {
                if (characters) {
                    gsap.to(characters, {
                        y: -8,
                        scale: 1.008,
                        duration: 3.2,
                        ease: "sine.inOut",
                        repeat: -1,
                        yoyo: true,
                        transformOrigin: "center bottom",
                    });
                }

                if (scrollProgressRef.current) {
                    gsap.fromTo(
                        scrollProgressRef.current,
                        {
                            xPercent: -120,
                        },
                        {
                            xPercent: 320,
                            duration: 3.0,
                            ease: "sine.inOut",
                            repeat: -1,
                            repeatDelay: 0.35,
                        },
                    );
                }
            },
        );

        return () => {
            media.revert();
        };
    });

    useGSAP(() => {
        const media = gsap.matchMedia();
        media.add(
            "(min-width: 1600px) and (min-height: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
            () => {
                const rings = orbitRef.current?.querySelectorAll("[data-hero-orbit]");
                rings?.forEach((ring, index) => {
                    gsap.to(ring, {
                        rotation: index % 2 === 0 ? 360 : -360,
                        duration: 40 + index * 10,
                        repeat: -1,
                        ease: "none",
                        svgOrigin: "400 400",
                    });
                });
            },
        );
        return () => media.revert();
    });

    useGSAP(() => {
        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
            gsap.to(rotatingElementRef.current, {
                rotation: 360,
                duration: 2,
                ease: "power2.inOut",
                transformOrigin: "center center",
            });
        });
        return () => media.revert();
    });
    return (
        <section
            ref={sectionRef}
            id="hero"
            className="relative overflow-hidden py-4 sm:py-6 lg:py-8"
            aria-labelledby="hero-title"
            data-story-section="hero"
            data-story-step="1"
            data-cinematic-scene="hero"
            data-motion="fade-up"
            data-motion-state="pending"
        >
            <div className="hero-wide-decor" aria-hidden="true">
                <div className="hero-editorial-rail">
                    <span className="hero-editorial-rail__index">001 / 006</span>
                    <span className="hero-editorial-rail__line" />
                    <span className="hero-editorial-rail__vertical">CREATIVITY × TECHNOLOGY</span>
                    <span className="hero-editorial-rail__indicator" />
                    <span className="hero-editorial-rail__coordinate">Y / 001</span>
                </div>
                <div className="hero-studio-signature">
                    <span>PIXARDIA / DIGITAL STUDIO</span>
                    <span className="hero-studio-signature__line" />
                    <strong>BUILD BEYOND.</strong>
                    <span className="hero-studio-signature__coordinate">+ &nbsp; 01 — ∞</span>
                </div>
            </div>
            <div
                className="site-container hero-layout relative z-10"
                data-cinematic-layer=""
            >
                <p
                    className="max-w-[280px] font-[var(--font-archivo)] text-[11px] font-black uppercase leading-[1.2] tracking-[0.2em] text-[#5149da] sm:max-w-[500px] sm:text-[clamp(12px,1.2vw,16px)] sm:leading-none"
                    data-cinematic-element="hero-eyebrow"
                >
                    {t("creative digital studio / ai augmented")}
                </p>

                <h1
                    id="hero-title"
                    className="hero-title relative z-20 mt-6 font-[var(--font-archivo)] font-black uppercase leading-[0.85] text-[#1e1e1e] sm:mt-0"
                    data-cinematic-element="hero-title"
                >
                    <span className="hero-title__digital block whitespace-normal text-[clamp(58px,18vw,90px)] tracking-[-0.03em] sm:whitespace-nowrap sm:text-[clamp(70px,15vw,150px)] lg:text-[clamp(80px,16vw,212px)]">
                        <span className="-ml-[0.05em] inline-block">
                            {t("Digital")}
                            </span>
                    </span>

                    <span className="hero-title__agency block whitespace-normal text-[#5149da] text-[clamp(58px,18vw,90px)] tracking-[-0.04em] sm:ml-[0.35em] sm:whitespace-nowrap sm:text-[clamp(70px,14vw,140px)] lg:ml-[0.55em] lg:text-[clamp(80px,15vw,205px)]">
                        {t("Agency")}
                        </span>
                </h1>

                <p
                    className="hero-copy mt-7 max-w-[300px] font-[var(--font-archivo)] text-lg py-5 font-bold uppercase leading-none tracking-[0.03em] text-[#1E1E1E] sm:mt-[clamp(30px,6vw,90px)] sm:text-[clamp(18px,2vw,24px)] lg:max-w-[360px]"
                    data-cinematic-element="hero-copy"
                >
                    {t("We design, build and scale digital products that move businesses forward.")}
                </p>

                <Link
                    href={publicPath(locale, siteConfig.links.services)}
                    className="hero-cta flex w-fit items-center gap-5 py-6 text-[#1E1E1E] no-underline hover:text-[#5149da] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5149da] sm:py-[30px]"
                    data-cinematic-element="hero-cta"
                >
                    <Image
                        ref={rotatingElementRef}
                        src="/icons/arrow.svg"
                        alt=""
                        width={96}
                        height={96}
                        aria-hidden="true"
                        className="size-16 shrink-0 sm:size-20 lg:size-24"
                    />

                    <span className="font-[var(--font-archivo)] text-lg font-black uppercase leading-none tracking-[0.03em] sm:text-[clamp(18px,2vw,24px)]">
                        {t("explore services")}
                        </span>
                </Link>

                <div
                    className="hero-meta mt-5 flex flex-col items-start gap-6 sm:mt-[2%] sm:flex-row sm:justify-between sm:gap-[30px]"
                    data-cinematic-element="hero-meta"
                >
                    <div>
                        <p className="font-[var(--font-archivo)] text-xs uppercase leading-none tracking-[0.03em] text-[#54545c] sm:text-base">
                            {t("scroll to explore")}
                        </p>

                        <div
                            className="mt-3 h-2 w-[121px] overflow-hidden rounded-[10px] bg-[#C5C6C8]"
                            aria-hidden="true"
                        >
                            <div ref={scrollProgressRef}
                                 className="h-full w-1/2 rounded-full bg-[#1E1E1E] will-change-transform" />
                        </div>
                    </div>

                    <div className="hero-availability text-left sm:text-right">
                        <p className="font-[var(--font-archivo)] text-xs uppercase leading-none tracking-[0.03em] text-[#54545c] sm:text-base">
                            {t("project intake: open")}
                        </p>

                        <p className="font-[var(--font-archivo)] text-xs uppercase leading-none tracking-[0.03em] text-[#54545c] sm:text-base">
                            {t("Germany / Europe / Worldwide")}
                        </p>
                    </div>
                </div>

                <div
                    className="hero-character will-change-transform relative mt-4 flex w-full justify-center pt-1 sm:mt-5 min-[1280px]:absolute min-[1280px]:bottom-0 min-[1280px]:left-1/2 min-[1280px]:z-20 min-[1280px]:mt-0 min-[1280px]:w-auto min-[1280px]:-translate-x-1/2 min-[1280px]:pt-0"
                    data-cinematic-element="hero-character"
                >
                    <div className="hero-orbital-field" ref={orbitRef} aria-hidden="true">
                        <svg viewBox="0 0 800 800" fill="none" focusable="false">
                            <g data-hero-orbit="outer">
                                <circle cx="400" cy="400" r="370" />
                                <path d="M400 22v16M762 400h16M400 762v16M22 400h16" />
                                <circle className="hero-orbit__lime" cx="400" cy="30" r="4" />
                            </g>
                            <g data-hero-orbit="inner">
                                <circle cx="400" cy="400" r="306" />
                                <circle className="hero-orbit__violet" cx="706" cy="400" r="3" />
                                <path d="M94 394v12M394 706h12" />
                            </g>
                            <path d="M386 400h28M400 386v28" />
                            <text x="414" y="390">X / 000</text>
                        </svg>
                    </div>
                    <div className={styles.visual} data-hero-visual="">
                        <span className={styles.contactGlow} data-hero-contact-glow="" aria-hidden="true" />
                        <HeroFrameAnimation
                            canvasRef={charactersRef}
                            className="h-auto w-[min(86vw,340px)] max-w-full object-contain sm:w-[clamp(340px,44vw,470px)] min-[1280px]:w-[clamp(320px,42vw,697px)]"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
