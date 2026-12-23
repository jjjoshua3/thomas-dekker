import { createFileRoute } from "@tanstack/react-router";
import { Footer, Header, InstallGuide } from "@/components/site/chrome";

export const Route = createFileRoute("/installeren")({
  component: InstallPage,
});

function InstallPage() {
  return (
    <>
      <Header />
      <main id="top" className="section">
        <div className="wrap narrow">
          <InstallGuide />
          <p className="fine">
            <a href="/#steun">Terug naar de steunactie</a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
