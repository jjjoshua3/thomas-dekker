import { useEffect, useId, useState } from "react";
import { Menu, Moon, Share2, Sun, X } from "lucide-react";
import { ETSY_URL, GOFUNDME_URL, INSTAGRAM_URL, SHARE_TEXT, TIKTOK_URL } from "@/lib/links";

const THEME_KEY = "atelier-theme";

function applyTheme(next: "light" | "dark") {
  document.documentElement.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    next === "dark" ? "#12110F" : "#F7F5F0",
  );
  window.dispatchEvent(new Event("atelier-theme"));
}

export function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
}

export function note(message: string) {
  window.dispatchEvent(new CustomEvent("atelier-note", { detail: message }));
}

export async function sharePage() {
  const url = window.location.href.split("#")[0];
  const data = { title: "Thomas Dekker", text: SHARE_TEXT, url };
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    note("Link gekopieerd");
  } catch {
    note("Kopieer de link uit de adresbalk");
  }
}

export function Toast() {
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let timer = 0;
    const onNote = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setMessage(detail);
      setOpen(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setOpen(false), 2400);
    };
    window.addEventListener("atelier-note", onNote);
    return () => {
      window.removeEventListener("atelier-note", onNote);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className={open ? "toast show" : "toast"} role="status" aria-live="polite">
      {message}
    </div>
  );
}

export function ServiceWorker() {
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

const NAV = [
  { href: "/#verhaal", label: "Verhaal" },
  { href: "/#werk", label: "Werk" },
  { href: "/#video", label: "Video" },
  { href: "/#steun", label: "Steun" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={scrolled ? "header is-scrolled" : "header"}>
      <div className="wrap header-bar">
        <a className="mark" href="/#top">
          <span className="mark-name">Thomas Dekker</span>
          <span className="mark-handle">@thomasvsthedemiurge</span>
        </a>
        <nav className="nav-desktop" aria-label="Pagina">
          {NAV.map((item) => (
            <a key={item.href} className="nav-link" href={item.href}>
              {item.label}
            </a>
          ))}
          <a className="btn btn-gold" href={ETSY_URL} target="_blank" rel="noopener noreferrer">
            Bestellen
          </a>
        </nav>
        <div className="header-tools">
          <button className="icon-btn" type="button" onClick={toggleTheme} aria-label="Wissel licht en donker">
            <Sun className="when-dark" size={18} strokeWidth={1.6} />
            <Moon className="when-light" size={18} strokeWidth={1.6} />
          </button>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
            <span className="sr-only">{open ? "Menu sluiten" : "Menu openen"}</span>
          </button>
        </div>
      </div>
      <div className={open ? "wrap menu-panel open" : "wrap menu-panel"} id={panelId}>
        {NAV.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
        <a href={ETSY_URL} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
          Bestellen
        </a>
        <a href="/installeren" onClick={() => setOpen(false)}>
          Installeren
        </a>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <nav className="footer-row" aria-label="Verder">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer">
            TikTok-video
          </a>
          <a href={GOFUNDME_URL} target="_blank" rel="noopener noreferrer">
            GoFundMe
          </a>
          <a href={ETSY_URL} target="_blank" rel="noopener noreferrer">
            Bestellen
          </a>
          <a href="/installeren">Installeren</a>
          <button className="nav-link" type="button" onClick={sharePage}>
            <Share2 size={16} strokeWidth={1.6} /> Deel
          </button>
        </nav>
        <p>
          Steun- en portfoliopagina voor Thomas Dekker. Geen tracking, geen cookiebanner.
        </p>
      </div>
    </footer>
  );
}

type BeforeInstall = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferredInstall: BeforeInstall | null = null;

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstall = event as BeforeInstall;
    window.dispatchEvent(new Event("atelier-install"));
  });
}

export function useInstallReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setReady(Boolean(deferredInstall));
    sync();
    window.addEventListener("atelier-install", sync);
    return () => window.removeEventListener("atelier-install", sync);
  }, []);
  return ready;
}

export async function promptInstall() {
  if (!deferredInstall) return false;
  await deferredInstall.prompt();
  const choice = await deferredInstall.userChoice;
  deferredInstall = null;
  window.dispatchEvent(new Event("atelier-install"));
  return choice.outcome === "accepted";
}

export function InstallGuide({ compact = false }: { compact?: boolean }) {
  const ready = useInstallReady();
  return (
    <div>
      {!compact ? (
        <>
          <p className="kicker">PWA</p>
          <h2>Zet het atelier op je beginscherm</h2>
        </>
      ) : null}
      <p className="lede" style={{ marginTop: compact ? 0 : undefined }}>
        Een eigen icoon, zonder appwinkel. De pagina opent daarna als een rustige galerij, ook als je even geen bereik hebt.
      </p>
      {ready ? (
        <div className="actions">
          <button
            className="btn btn-ink"
            type="button"
            onClick={() => {
              void promptInstall().then((ok) => {
                if (ok) note("Het atelier staat op je scherm");
              });
            }}
          >
            Installeer nu
          </button>
        </div>
      ) : null}
      <h3>iPhone en iPad</h3>
      <ol className="steps">
        <li>Tik op het deel-icoon in Safari.</li>
        <li>Kies Zet op beginscherm.</li>
        <li>Bevestig met Voeg toe. Het gouden ring-icoon verschijnt daarna tussen je apps.</li>
      </ol>
      <h3>Android</h3>
      <ol className="steps">
        <li>Open het menu van Chrome.</li>
        <li>Kies App installeren of Toevoegen aan startscherm.</li>
        <li>Staat de knop Installeer nu hierboven, dan is dat de kortste weg.</li>
      </ol>
      <p className="fine">
        Het icoon is een bladgouden ring, hetzelfde teken als in het portret. De installatie bewaart deze pagina lokaal. Er wordt niets gemeten.
      </p>
    </div>
  );
}

export function InstallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="sheet-back" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <p className="kicker">PWA</p>
        <h2 id={titleId}>Zet het atelier op je beginscherm</h2>
        <InstallGuide compact />
        <button className="btn btn-line" type="button" onClick={onClose}>
          Sluiten
        </button>
      </div>
    </div>
  );
}
