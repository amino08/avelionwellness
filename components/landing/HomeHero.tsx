"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { CARE } from "@/lib/constants";
import { AVELION_HERO_PATHS } from "@/lib/avelion-images";
import { MotionButtonWrap } from "@/components/motion/MotionButton";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { useMounted } from "@/lib/use-mounted";

export function HomeHero() {
  const mounted = useMounted();
  const prefersReducedMotion = useReducedMotion();
  const animate = mounted && !prefersReducedMotion;
  const [heroImageAvailable, setHeroImageAvailable] = useState(false);

  useEffect(() => {
    const probe = new window.Image();
    probe.onload = () => setHeroImageAvailable(true);
    probe.onerror = () => setHeroImageAvailable(false);
    probe.src = AVELION_HERO_PATHS.homepage;
  }, []);

  const motionProps = animate
    ? {
        initial: "hidden" as const,
        animate: "visible" as const,
        variants: staggerContainer,
      }
    : {};

  const content = (
    <>
      {animate ? (
        <motion.p variants={fadeUp} className="type-eyebrow">
          Premium Healthcare
        </motion.p>
      ) : (
        <p className="type-eyebrow">Premium Healthcare</p>
      )}

      {animate ? (
        <motion.h1 variants={fadeUp} className="type-hero max-w-2xl">
          The Future of Longevity.
        </motion.h1>
      ) : (
        <h1 className="type-hero max-w-2xl">The Future of Longevity.</h1>
      )}

      {animate ? (
        <motion.p
          variants={fadeUp}
          className="type-body-lg mt-6 max-w-xl sm:mt-8"
        >
          Physician-guided healthcare. Premium research products. Built under
          one uncompromising standard.
        </motion.p>
      ) : (
        <p className="type-body-lg mt-6 max-w-xl sm:mt-8">
          Physician-guided healthcare. Premium research products. Built under
          one uncompromising standard.
        </p>
      )}

      {animate ? (
        <motion.div
          variants={fadeUp}
          className="mt-10 flex w-full max-w-md flex-col gap-3 sm:mt-12 sm:max-w-none sm:flex-row sm:justify-center"
        >
          <MotionButtonWrap className="w-full sm:w-auto">
            <a href={CARE.url} className="btn-primary w-full sm:w-auto">
              Visit Avelion Care
            </a>
          </MotionButtonWrap>
          <MotionButtonWrap className="w-full sm:w-auto">
            <Link href="/wellness-store" className="btn-secondary w-full sm:w-auto">
              Explore Wellness
            </Link>
          </MotionButtonWrap>
        </motion.div>
      ) : (
        <div className="mt-10 flex w-full max-w-md flex-col gap-3 sm:mt-12 sm:max-w-none sm:flex-row sm:justify-center">
          <a href={CARE.url} className="btn-primary w-full sm:w-auto">
            Visit Avelion Care
          </a>
          <Link href="/wellness-store" className="btn-secondary w-full sm:w-auto">
            Explore Wellness
          </Link>
        </div>
      )}
    </>
  );

  const heroImage = heroImageAvailable ? (
    <div
      className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-soft)] bg-surface-1 lg:mx-0 lg:max-w-none lg:flex-1"
    >
      <Image
        src={AVELION_HERO_PATHS.homepage}
        alt="Avelion Wellness lifestyle photography"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 480px"
        className="object-contain object-center p-4 sm:p-6"
      />
    </div>
  ) : null;

  const layoutClass = heroImageAvailable
    ? "mx-auto flex w-full max-w-5xl flex-col items-center gap-10 lg:flex-row lg:items-center lg:gap-14 lg:text-left"
    : "mx-auto flex max-w-3xl flex-col items-center text-center";

  const textColumnClass = heroImageAvailable
    ? "flex flex-col items-center text-center lg:items-start lg:text-left lg:flex-1"
    : "flex flex-col items-center text-center";

  return (
    <section className="relative overflow-hidden bg-white pb-14 pt-24 sm:pb-16 sm:pt-28 lg:pb-20 lg:pt-32">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_0%,rgba(47,111,228,0.04)_0%,transparent_52%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--border-soft)] to-transparent" />

      <div className="relative mx-auto w-full max-w-5xl px-5 sm:px-7">
        {heroImageAvailable && (
          <div className="mb-10 lg:hidden">{heroImage}</div>
        )}

        {animate ? (
          <motion.div {...motionProps} className={layoutClass}>
            <div className={textColumnClass}>{content}</div>
            {heroImageAvailable && (
              <div className="hidden lg:block lg:flex-1">{heroImage}</div>
            )}
          </motion.div>
        ) : (
          <div className={layoutClass}>
            <div className={textColumnClass}>{content}</div>
            {heroImageAvailable && (
              <div className="hidden lg:block lg:flex-1">{heroImage}</div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
