"use client";

import Image from "next/image";
import Link from "next/link";
import ButcemHeader from "./ButcemHeader";
import ButcemGallery from "./ButcemGallery";
import { useI18n } from "../lib/i18n";

const APP_STORE_URL = "https://apps.apple.com";

function DownloadButton({ alt }: { alt: string }) {
  return (
    <a href={APP_STORE_URL} style={{ display: "inline-block" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/appstore_download.svg" alt={alt} style={{ height: 52 }} />
    </a>
  );
}

export default function ButcemContent() {
  const { t } = useI18n();
  const b = t.butcem;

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

      <ButcemGallery />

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
