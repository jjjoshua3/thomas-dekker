import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { DimensionField, PresenceTrace } from "@/components/site/dimension";
import { ServiceWorker, Toast } from "@/components/site/chrome";
import appCss from "../styles.css?url";

const THEME_BOOT = `(function(){try{var k="atelier-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.setAttribute("data-theme",t);if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("motion");}var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="dark"?"#12110F":"#F7F5F0");}catch(e){}})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Thomas Dekker. Terug bij de kunst" },
      {
        name: "description",
        content:
          "Portfolio en steunpagina van tekenaar Thomas Dekker uit Rotterdam. Na vier jaar stilstand pakt hij het tekenen met bladgoud weer op.",
      },
      { name: "theme-color", content: "#F7F5F0" },
      { name: "apple-mobile-web-app-title", content: "Thomas Dekker" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "mobile-web-app-capable", content: "yes" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,560;1,9..144,500&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icon-192.png" },
    ],
  }),
  component: () => (
    <html lang="nl" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <DimensionField />
          <div className="grain" aria-hidden="true" />
          <PresenceTrace />
          <a className="skip" href="#top">
            Naar de inhoud
          </a>
          <div className="site">
            <Outlet />
          </div>
          <Toast />
          <ServiceWorker />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
