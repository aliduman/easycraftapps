"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import ButcemHeader from "./ButcemHeader";
import styles from "./ButcemGallery.module.css";
import { useI18n } from "../lib/i18n";

const APP_STORE_URL = "https://apps.apple.com";

const lightScreenshots = [
  { name: "home", tr: "Ana ekran", en: "Home", mockup: true },
  { name: "history", tr: "İşlem geçmişi", en: "Transaction history", mockup: true },
  { name: "transaction-detail", tr: "İşlem detayı", en: "Transaction detail", mockup: true },
  { name: "reports", tr: "Raporlar", en: "Reports", mockup: true },
  { name: "quick-add", tr: "Hızlı işlem ekle", en: "Quick add", mockup: false },
  { name: "currency", tr: "Para birimi seçimi", en: "Choose a currency", mockup: false },
  { name: "settings", tr: "Ayarlar", en: "Settings", mockup: true },
] as const;

const darkScreenshots = [
  { name: "home", tr: "Ana ekran", en: "Home" },
  { name: "history", tr: "İşlem geçmişi", en: "Transaction history" },
  { name: "reports", tr: "Raporlar", en: "Reports" },
  { name: "settings", tr: "Ayarlar", en: "Settings" },
] as const;

const DARK_SCHEME = "(prefers-color-scheme: dark)";

function resolveDarkGallery() {
  const theme = document.documentElement.dataset.theme;
  return theme === "dark" ||
    (theme !== "light" && window.matchMedia(DARK_SCHEME).matches);
}

function subscribeToGalleryTheme(callback: () => void) {
  const preference = window.matchMedia(DARK_SCHEME);
  const themeAttribute = new MutationObserver(callback);
  themeAttribute.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  preference.addEventListener("change", callback);
  return () => {
    themeAttribute.disconnect();
    preference.removeEventListener("change", callback);
  };
}

const defaultGalleryTheme = () => false;

function CarouselButton({
  dir,
  onClick,
}: {
  dir: -1 | 1;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={dir === -1 ? "Previous" : "Next"}
      style={{
        position: "absolute",
        top: "50%",
        transform: "translateY(-50%)",
        [dir === -1 ? "left" : "right"]: 12,
        zIndex: 10,
        width: 38,
        height: 38,
        borderRadius: "50%",
        border: "1px solid var(--border)",
        background: "color-mix(in srgb, var(--bg) 85%, transparent)",
        WebkitBackdropFilter: "blur(8px)",
        backdropFilter: "blur(8px)",
        color: "var(--fg)",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ transform: dir === -1 ? "rotate(180deg)" : undefined }}
      >
        <path d="M9 18l6-6-6-6" />
      </svg>
    </button>
  );
}

function DownloadButton({ alt }: { alt: string }) {
  return (
    <a href={APP_STORE_URL} style={{ display: "inline-block" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/appstore_download.svg" alt={alt} style={{ height: 52 }} />
    </a>
  );
}

export default function ButcemContent() {
  const { t, lang } = useI18n();
  const isDarkGallery = useSyncExternalStore(
    subscribeToGalleryTheme,
    resolveDarkGallery,
    defaultGalleryTheme,
  );
  const b = t.butcem;

  // Ekrana sığmadığında otomatik kayan carousel
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const check = () => {
      setCanScroll(el.scrollWidth > el.clientWidth + 8);
    };
    el.scrollLeft = 0;
    const resizeObserver = new ResizeObserver(check);
    resizeObserver.observe(el);
    const request = window.requestAnimationFrame(check);
    return () => {
      resizeObserver.disconnect();
      window.cancelAnimationFrame(request);
    };
  }, [isDarkGallery]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const id = setInterval(() => {
      if (pausedRef.current) return;
      if (el.scrollWidth <= el.clientWidth + 8) return; // sığıyorsa kaydırma
      const step = 236; // görsel genişliği + boşluk
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      el.scrollTo({
        left: atEnd ? 0 : el.scrollLeft + step,
        behavior: "smooth",
      });
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const pause = () => {
    pausedRef.current = true;
  };
  const resume = () => {
    pausedRef.current = false;
  };

  const scrollByStep = (dir: -1 | 1) => {
    trackRef.current?.scrollBy({ left: dir * 236, behavior: "smooth" });
  };

  // Masaüstünde fareyle sürükleyerek kaydırma (mobilde native touch scroll çalışır)
  const dragRef = useRef<{ startX: number; startLeft: number } | null>(null);

  const onDragStart = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    dragRef.current = { startX: e.pageX, startLeft: el.scrollLeft };
    pause();
  };

  const onDragMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !dragRef.current) return;
    e.preventDefault();
    el.scrollLeft = dragRef.current.startLeft - (e.pageX - dragRef.current.startX);
  };

  const onDragEnd = () => {
    dragRef.current = null;
  };

  const features = [
    { title: b.f1Title, text: b.f1Text },
    { title: b.f2Title, text: b.f2Text },
    { title: b.f3Title, text: b.f3Text },
    { title: b.f4Title, text: b.f4Text },
    { title: b.f5Title, text: b.f5Text },
    { title: b.f6Title, text: b.f6Text },
    { title: b.f7Title, text: b.f7Text },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg)",
        color: "var(--fg)",
      }}
    >
      {/* Header */}
      <ButcemHeader />

      {/* Hero */}
      <section
        style={{
          maxWidth: 720,
          margin: "0 auto",
          padding: "48px 24px 40px",
          width: "100%",
          textAlign: "center",
        }}
      >
        <Image
          src="/apps/butcem/app_icon.png"
          alt="Bütçem icon"
          width={92}
          height={92}
          priority
          style={{ borderRadius: 20, margin: "0 auto 24px" }}
        />
        <h1
          style={{
            fontSize: 36,
            fontWeight: 800,
            letterSpacing: "-0.8px",
            lineHeight: 1.15,
            marginBottom: 16,
          }}
        >
          {b.heroTitle}
        </h1>
        <p
          style={{
            fontSize: 17,
            color: "var(--fg-secondary)",
            lineHeight: 1.6,
            maxWidth: 560,
            margin: "0 auto 28px",
          }}
        >
          {b.heroSubtitle}
        </p>
        <DownloadButton alt={b.download} />
      </section>

      {/* Screenshots — full width */}
      <section
        className={styles.gallery}
        data-gallery-theme={isDarkGallery ? "dark" : "light"}
        style={{
          width: "100%",
          padding: "16px 0 56px",
          position: "relative",
        }}
      >
        {canScroll && (
          <>
            <CarouselButton dir={-1} onClick={() => scrollByStep(-1)} />
            <CarouselButton dir={1} onClick={() => scrollByStep(1)} />
          </>
        )}
        <div
          ref={trackRef}
          onMouseEnter={pause}
          onMouseLeave={() => {
            onDragEnd();
            resume();
          }}
          onTouchStart={pause}
          onTouchEnd={resume}
          onPointerDown={pause}
          onPointerUp={resume}
          onMouseDown={onDragStart}
          onMouseMove={onDragMove}
          onMouseUp={onDragEnd}
          onDragStart={(e) => e.preventDefault()}
          style={{
            display: "flex",
            gap: 16,
            overflowX: "auto",
            padding: "0 24px 8px",
            WebkitOverflowScrolling: "touch",
            justifyContent: "safe center",
            scrollSnapType: "x proximity",
            cursor: canScroll ? "grab" : "default",
            userSelect: "none",
            touchAction: "pan-x pan-y",
          }}
        >
          {isDarkGallery ? darkScreenshots.map(({ name, tr, en }) => (
            // eslint-disable-next-line @next/next/no-img-element -- compact static WebP
            <img
              key={`dark-${name}`}
              src={`/apps/butcem/dark/${name}.webp`}
              alt={`Bütçem — ${lang === "tr" ? tr : en}`}
              width={660}
              height={1365}
              loading="lazy"
              decoding="async"
              style={{
                flexShrink: 0,
                width: 220,
                height: "auto",
                scrollSnapAlign: "center",
              }}
            />
          )) : lightScreenshots.map(({ name, tr, en, mockup }) => (
            // eslint-disable-next-line @next/next/no-img-element -- compact WebP or static 1x/2x srcset
            <img
              key={name}
              src={mockup ? `/apps/butcem/light/${name}.webp` : `/apps/butcem/${name}.png`}
              srcSet={mockup ? undefined : `/apps/butcem/${name}.png 1x, /apps/butcem/${name}@2x.png 2x`}
              alt={`Bütçem — ${lang === "tr" ? tr : en}`}
              width={mockup ? 660 : 220}
              height={mockup ? 1367 : 450}
              loading="lazy"
              decoding="async"
              style={{
                borderRadius: mockup ? 0 : 18,
                flexShrink: 0,
                width: 220,
                height: "auto",
                scrollSnapAlign: "center",
              }}
            />
          ))}
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        style={{
          maxWidth: 960,
          margin: "0 auto",
          width: "100%",
          padding: "0 24px 56px",
          scrollMarginTop: 80,
        }}
      >
        <h2
          style={{
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "-0.3px",
            marginBottom: 24,
          }}
        >
          {b.featuresTitle}
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {features.map((f) => (
            <div
              key={f.title}
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--border)",
                borderRadius: 14,
                padding: 22,
              }}
            >
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>
                {f.title}
              </h3>
              <p
                style={{
                  fontSize: 13.5,
                  color: "var(--fg-secondary)",
                  lineHeight: 1.6,
                }}
              >
                {f.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section
        style={{
          maxWidth: 720,
          margin: "0 auto",
          width: "100%",
          padding: "0 24px 64px",
          textAlign: "center",
          flex: 1,
        }}
      >
        <h2
          style={{
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "-0.3px",
            marginBottom: 20,
          }}
        >
          {b.ctaTitle}
        </h2>
        <DownloadButton alt={b.download} />
        <p style={{ marginTop: 28 }}>
          <Link href="/" style={{ fontSize: 14, color: "var(--link)" }}>
            {b.otherApps}
          </Link>
        </p>
      </section>

      {/* Divider */}
      <div
        style={{
          maxWidth: 960,
          margin: "0 auto",
          width: "100%",
          padding: "0 24px",
        }}
      >
        <hr style={{ border: "none", borderTop: "1px solid var(--border)" }} />
      </div>

      {/* Footer */}
      <footer
        style={{
          maxWidth: 960,
          margin: "0 auto",
          width: "100%",
          padding: "0 24px",
        }}
      >
        <div
          style={{
            padding: "20px 0 36px",
            display: "flex",
            flexWrap: "wrap",
            gap: "6px 12px",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 13, color: "var(--fg-secondary)" }}>
            {t.common.footerCopyright}
          </span>
          <span style={{ fontSize: 13, color: "var(--fg-tertiary)" }}>·</span>
          <Link href="/butcem/terms" style={{ fontSize: 13, color: "var(--fg-secondary)" }}>
            {t.common.footerTerms}
          </Link>
          <Link
            href="/butcem/privacy"
            style={{
              fontSize: 13,
              color: "var(--fg-secondary)",
              textDecoration: "none",
            }}
          >
            {t.common.footerPrivacy}
          </Link>
          <span style={{ fontSize: 13, color: "var(--fg-tertiary)" }}>·</span>
          <Link
            href="/butcem/contact"
            style={{
              fontSize: 13,
              color: "var(--fg-secondary)",
              textDecoration: "none",
            }}
          >
            {t.common.footerContact}
          </Link>
        </div>
      </footer>
    </div>
  );
}
