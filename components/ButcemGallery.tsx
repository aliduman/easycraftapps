"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent } from "react";
import {
  GALLERY_BASE,
  galleryImagePath,
  languages,
  parseGalleryEntries,
  themes,
  type Device,
  type GalleryEntry,
  type GalleryTheme,
  type Language,
} from "../lib/butcem-gallery";
import { useI18n } from "../lib/i18n";
import styles from "./ButcemGallery.module.css";

type DeviceTab = "pro-max" | "duo";
type DuoState = "duo-open" | "duo-closed";
const tabs = ["pro-max", "duo"] as const;

const legacy = {
  light: [
    ["home", "Ana ekran", "Home"],
    ["history", "İşlem geçmişi", "Transaction history"],
    ["quick-add", "Hızlı işlem ekle", "Quick add"],
    ["reports", "Raporlar", "Reports"],
    ["shared-expenses", "Ortak harcamalar", "Shared expenses"],
    ["shared-expense-add", "Ortak harcama ekle", "Add a shared expense"],
  ],
  dark: [
    ["home", "Ana ekran", "Home"],
    ["history", "İşlem geçmişi", "Transaction history"],
    ["reports", "Raporlar", "Reports"],
    ["expense-split", "Harcama paylaşımı", "Split an expense"],
    ["settings", "Ayarlar", "Settings"],
  ],
} as const;

const DARK = "(prefers-color-scheme: dark)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function resolveDarkGallery() {
  const theme = document.documentElement.dataset.theme;
  return theme === "dark" ||
    (theme !== "light" && window.matchMedia(DARK).matches);
}

function subscribeToGalleryTheme(callback: () => void) {
  const preference = window.matchMedia(DARK);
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

const defaultDarkGallery = () => false;

export default function ButcemGallery() {
  const { lang: pageLanguage } = useI18n();
  const tr = pageLanguage === "tr";
  const siteIsDark = useSyncExternalStore(
    subscribeToGalleryTheme,
    resolveDarkGallery,
    defaultDarkGallery,
  );
  const [manifest, setManifest] = useState<GalleryEntry[]>([]);
  const [tab, setTab] = useState<DeviceTab>("pro-max");
  const [duoState, setDuoState] = useState<DuoState | null>(null);
  const [langOverride, setLangOverride] = useState<Language | null>(null);
  const [themeOverride, setThemeOverride] = useState<GalleryTheme | null>(null);
  const galleryLang = langOverride ?? pageLanguage;
  const galleryTheme = themeOverride ?? (siteIsDark ? "dark" : "light");
  const isUpdated = manifest.length > 0;
  const galleryPanel = `butcem-gallery-panel-${tab}`;

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${GALLERY_BASE}/manifest.json`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then(data => setManifest(parseGalleryEntries(data)))
      .catch(() => { /* On production rollbacks or offline, retain the current gallery. */ });
    return () => controller.abort();
  }, []);

  const filteredEntries = manifest.filter(
    entry => entry.lang === galleryLang && entry.theme === galleryTheme,
  );
  const modes = (["duo-open", "duo-closed"] as const).filter(
    device => manifest.some(entry => entry.device === device),
  );
  const selectedDuo: DuoState =
    duoState ?? modes.find(mode => filteredEntries.some(entry => entry.device === mode)) ?? modes[0] ?? "duo-open";
  const device = tab === "duo" ? selectedDuo : "pro-max";
  const entries = filteredEntries.filter(entry => entry.device === device);
  const images = isUpdated
    ? entries.map(entry => ({ path: galleryImagePath(entry), label: entry[galleryLang], width: entry.width, height: entry.height }))
    : legacy[galleryTheme].map(([name, labelTR, labelEN]) => ({
      path: `/apps/butcem/gallery-20261206/${galleryTheme}/${name}.webp`,
      label: tr ? labelTR : labelEN,
      width: 660,
      height: 1365,
    }));

  const chooseTab = (next: DeviceTab) => {
    setTab(next);
    if (next === "duo") setDuoState(null);
  };

  const onDeviceKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const available = tabs.filter(
      item => item === "pro-max" || modes.length > 0,
    );
    // The two tabs are horizontal in both languages.
    let next: DeviceTab;
    if (event.key === "Home") next = available[0];
    else if (event.key === "End") next = available[available.length - 1];
    else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const offset = event.key === "ArrowRight" ? 1 : -1;
      next = available[(available.indexOf(tab) + offset + available.length) % available.length];
    } else return;
    event.preventDefault();
    chooseTab(next);
    document.getElementById(`butcem-gallery-tab-${next}`)?.focus();
  };

  return (
    <section
      aria-labelledby="butcem-gallery-title"
      className={styles.gallery}
      data-gallery-theme={galleryTheme}
      data-follow-site={themeOverride === null}
    >
      <div className={styles.galleryHeader}>
        <h2 id="butcem-gallery-title">{tr ? "Bütçem ekranları" : "Explore Bütçem"}</h2>
        {isUpdated && <p>{tr ? "Cihaz, ekran dili ve görünümü seç." : "Choose a device, screen language, and appearance."}</p>}
        {isUpdated && (
          <div className={styles.controls}>
            <div className={styles.deviceTabs} role="tablist" aria-label={tr ? "Cihaz" : "Device"}>
              {tabs.map(item => (
                <button
                  key={item}
                  id={`butcem-gallery-tab-${item}`}
                  className={styles.option}
                  type="button"
                  role="tab"
                  aria-selected={tab === item}
                  aria-controls={`butcem-gallery-panel-${item}`}
                  tabIndex={tab === item ? 0 : -1}
                  disabled={item === "duo" && modes.length === 0}
                  onClick={() => chooseTab(item)}
                  onKeyDown={onDeviceKey}
                >
                  {item === "pro-max" ? "iPhone 18 Pro Max" : "iPhone Duo"}
                </button>
              ))}
            </div>
            <div className={styles.secondaryControls}>
              <div className={styles.segment} role="group" aria-label={tr ? "Ekran dili" : "Screen language"}>
                {languages.map(locale => (
                  <button
                    key={locale}
                    className={styles.option}
                    type="button"
                    lang={locale}
                    aria-pressed={galleryLang === locale}
                    onClick={() => { setLangOverride(locale); setDuoState(null); }}
                  >
                    {locale === "tr" ? "Türkçe" : "English"}
                  </button>
                ))}
              </div>
              <div className={styles.segment} role="group" aria-label={tr ? "Görünüm" : "Appearance"}>
                {themes.map(theme => (
                  <button
                    key={theme}
                    className={styles.option}
                    type="button"
                    aria-pressed={galleryTheme === theme}
                    onClick={() => { setThemeOverride(theme); setDuoState(null); }}
                  >
                    {theme === "light" ? (tr ? "Açık mod" : "Light mode") : (tr ? "Koyu mod" : "Dark mode")}
                  </button>
                ))}
              </div>
            </div>
            {tab === "duo" && modes.length > 1 && (
              <div className={styles.segment} role="group" aria-label={tr ? "Duo ekranı" : "Duo screen"}>
                {modes.map(mode => (
                  <button
                    key={mode}
                    className={styles.option}
                    type="button"
                    aria-pressed={selectedDuo === mode}
                    onClick={() => setDuoState(mode)}
                  >
                    {mode === "duo-open" ? (tr ? "İç ekran (açık)" : "Inner screen (open)") : (tr ? "Dış ekran (kapalı)" : "Cover screen (closed)")}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {isUpdated && (
        <div
          id={`butcem-gallery-panel-${tab === "duo" ? "pro-max" : "duo"}`}
          role="tabpanel"
          aria-labelledby={`butcem-gallery-tab-${tab === "duo" ? "pro-max" : "duo"}`}
          hidden
        />
      )}
      <div
        role={isUpdated ? "tabpanel" : undefined}
        id={galleryPanel}
        aria-labelledby={isUpdated ? `butcem-gallery-tab-${tab}` : undefined}
        tabIndex={isUpdated ? 0 : undefined}
        className={styles.panel}
      >
        {images.length > 0 ? (
          <GalleryTrack
            key={`${isUpdated ? galleryLang : "legacy"}:${device}:${galleryTheme}`}
            images={images}
            device={device}
            labelLanguage={isUpdated ? galleryLang : pageLanguage}
            tr={tr}
          />
        ) : (
          <p className={styles.empty} role="status">
            {tr
              ? "Bu cihaz, dil ve tema için henüz ekran görüntüsü yok. Başka bir dil veya görünüm seçebilirsin."
              : "No screenshots yet for this device, language, and appearance. Try a different language or appearance."}
          </p>
        )}
      </div>
    </section>
  );
}

type GalleryImage = { path: string; label: string; width: number; height: number };

function GalleryTrack({ images, device, labelLanguage, tr }: { images: GalleryImage[]; device: Device; labelLanguage: Language; tr: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; startLeft: number } | null>(null);
  const [controls, setControls] = useState({ previous: false, next: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const check = () => {
      const previous = el.scrollLeft > 4;
      const next = el.scrollLeft + el.clientWidth + 4 < el.scrollWidth;
      setControls(value => value.previous === previous && value.next === next
        ? value
        : { previous, next });
    };
    const observer = new ResizeObserver(check);
    observer.observe(el);
    el.addEventListener("scroll", check, { passive: true });
    check();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", check);
    };
  }, []);

  const scroll = (direction: -1 | 1) => {
    const el = track.current;
    const first = el?.firstElementChild;
    if (!el || !first) return;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({
      left: direction * (first.getBoundingClientRect().width + gap),
      behavior: window.matchMedia(REDUCED_MOTION).matches ? "instant" : "smooth",
    });
  };

  const endDrag = () => { drag.current = null; };
  const startDrag = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !track.current || !(controls.previous || controls.next)) return;
    drag.current = { startX: event.clientX, startLeft: track.current.scrollLeft };
  };
  const moveDrag = (event: MouseEvent<HTMLDivElement>) => {
    if (!drag.current || !track.current) return;
    if (event.buttons !== 1) { endDrag(); return; }
    track.current.scrollLeft = drag.current.startLeft - (event.clientX - drag.current.startX);
  };

  return (
    <div className={styles.carousel} data-device={device}>
      <div
        ref={track}
        className={styles.track}
        id="butcem-gallery-track"
        data-scrollable={controls.previous || controls.next}
        tabIndex={controls.previous || controls.next ? 0 : undefined}
        role="group"
        aria-label={tr ? "Uygulama ekran görüntüleri" : "App screenshots"}
        onMouseDown={startDrag}
        onMouseMove={moveDrag}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onDragStart={event => event.preventDefault()}
      >
        {images.map(({ path, label, width, height }) => (
          <figure className={styles.card} key={path} lang={labelLanguage}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files, publicly cached */}
            <img src={path} alt={`Bütçem — ${label}`} width={width} height={height} loading="lazy" decoding="async" draggable={false} />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
      {(controls.previous || controls.next) && (
        <div className={styles.arrows}>
          {([-1, 1] as const).map(direction => {
            const label = direction === -1
              ? (tr ? "Önceki ekran" : "Previous screenshot")
              : (tr ? "Sonraki ekran" : "Next screenshot");
            return (
              <button
                key={direction}
                className={styles.arrow}
                type="button"
                aria-controls="butcem-gallery-track"
                aria-label={label}
                disabled={direction === -1 ? !controls.previous : !controls.next}
                onClick={() => scroll(direction)}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={direction === -1 ? "m14 5-7 7 7 7" : "m10 5 7 7-7 7"} />
                </svg>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
