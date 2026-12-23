import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  ETSY_URL,
  GOFUNDME_URL,
  GOFUNDME_WIDGET,
  INSTAGRAM_URL,
  TIKTOK_URL,
} from "@/lib/links";
import { Footer, Header, InstallSheet, sharePage } from "./chrome";

const WORKS = [
  {
    src: "/assets/werk-01.jpg",
    n: "01",
    title: "Op de route",
    meta: "Rotterdam",
    slot: "slot-34",
    className: "work",
    alt: "Thomas Dekker in zijn PostNL-jas, leunend tegen een deur in Rotterdam.",
    video: null,
  },
  {
    src: "/assets/werk-02.jpg",
    n: "02",
    title: "De hand",
    meta: "Bladgoud",
    slot: "slot-34",
    className: "work",
    alt: "Fijne tekening van een open hand met een boog van bladgoud.",
    video: "/assets/hand.mp4",
  },
  {
    src: "/assets/werk-03.jpg",
    n: "03",
    title: "Het raam",
    meta: "Bladgoud",
    slot: "slot-wide",
    className: "work work-wide",
    alt: "Lijntekening van een hoog raam en een tak, met een vlok bladgoud.",
    video: "/assets/raam.mp4",
  },
] as const;

function WorkFrame({
  src,
  n,
  title,
  meta,
  slot,
  className,
  alt,
  video,
}: (typeof WORKS)[number]) {
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const node = film.current;
    if (!node) return;
    node.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.pause();
      return;
    }
    node.play().catch(() => {});
  }, []);

  return (
    <figure className={className}>
      <div className={`slot ${slot}`}>
        <span className="gold-tick tl" aria-hidden="true" />
        <span className="gold-tick tr" aria-hidden="true" />
        <span className="gold-tick bl" aria-hidden="true" />
        <span className="gold-tick br" aria-hidden="true" />
        {video ? (
          <video
            ref={film}
            poster={src}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={alt}
          >
            <source src={video} type="video/mp4" />
          </video>
        ) : (
          <img src={src} alt={alt} width={1200} height={1600} />
        )}
      </div>
      <figcaption>
        <span>
          <em>{n}</em> {title}
        </span>
        <span>{meta}</span>
      </figcaption>
    </figure>
  );
}

function MeetingFilm() {
  return (
    <figure className="film">
      <span className="gold-tick tl" aria-hidden="true" />
      <span className="gold-tick tr" aria-hidden="true" />
      <span className="gold-tick bl" aria-hidden="true" />
      <span className="gold-tick br" aria-hidden="true" />
      <img
        src="/assets/thomas-route.jpg"
        alt="Thomas Dekker op zijn route in Rotterdam, in zijn PostNL-jas."
        width={1200}
        height={1600}
      />
    </figure>
  );
}

function GoFundMe() {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.innerHTML = "";
    const embed = document.createElement("div");
    embed.className = "gfm-embed";
    embed.dataset.url = GOFUNDME_WIDGET;
    node.appendChild(embed);

    const existing = document.querySelector("script[data-gfm]");
    if (existing) existing.remove();
    const script = document.createElement("script");
    script.src = "https://www.gofundme.com/static/js/embed.js";
    script.defer = true;
    script.dataset.gfm = "true";
    document.body.appendChild(script);

    const timer = window.setInterval(() => {
      if (node.querySelector("iframe")) setLive(true);
    }, 500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className={live ? "gfm-wrap is-live" : "gfm-wrap"}>
      {!live ? (
        <div className="gfm-standin">
          <p>De donatiemodule van GoFundMe verschijnt hier zodra je browser hem toelaat.</p>
        </div>
      ) : null}
      <div ref={ref} />
    </div>
  );
}

export function HomePage() {
  const stage = useRef<HTMLDivElement>(null);
  const [installOpen, setInstallOpen] = useState(false);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const inner = root.querySelector<HTMLElement>(".stage-inner");
    if (!inner) return;

    const move = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      inner.style.setProperty("--rx", (px * 7).toFixed(2));
      inner.style.setProperty("--ry", (py * 6).toFixed(2));
    };
    const leave = () => {
      inner.style.setProperty("--rx", "0");
      inner.style.setProperty("--ry", "0");
    };
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      <Header />
      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <p className="eyebrow reveal">Rotterdam · Tekeningen & bladgoud</p>
              <h1 className="display reveal d2">
                Terug bij de kunst. <em>Ruimte om opnieuw te beginnen.</em>
              </h1>
              <p className="lede reveal d3">
                Thomas is PostNL-bezorger en getalenteerd tekenaar uit Rotterdam. Na vier jaar stilstand vond hij zijn vuur voor kunst weer terug. Met jouw steun en aandacht krijgt hij wat ademruimte om weer te maken waar hij voor leeft.
              </p>
              <div className="actions">
                <a className="btn btn-ink" href="#steun">
                  Geef ademruimte
                </a>
                <a className="btn btn-line" href={ETSY_URL} target="_blank" rel="noopener noreferrer">
                  Bestel kunst
                </a>
                <a className="text-link" href="#verhaal">
                  Lees zijn verhaal
                </a>
              </div>
            </div>
            <div className="stage" ref={stage}>
              <div className="stage-inner">
                <div className="orbit" aria-hidden="true">
                  <i />
                </div>
                <figure className="plate">
                  <span className="gold-tick tl" aria-hidden="true" />
                  <span className="gold-tick tr" aria-hidden="true" />
                  <span className="gold-tick bl" aria-hidden="true" />
                  <span className="gold-tick br" aria-hidden="true" />
                  <img
                    src="/assets/thomas-portrait.jpg"
                    alt="Thomas Dekker kijkt omhoog, armen gekruist, met een lichte ring achter zijn hoofd."
                    width={1024}
                    height={1024}
                    fetchPriority="high"
                  />
                  <figcaption>
                    <span>Thomas Dekker</span>
                    <span>@thomasvsthedemiurge</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section className="dims" aria-label="Drie dimensies">
          <div className="wrap dims-grid">
            <article className="dim">
              <div className="dim-index">3D</div>
              <h2>Ruimte</h2>
              <p>
                Het portret kantelt zacht mee met je blik. Een gouden ring draait om de lijst, zoals het bladgoud in zijn tekeningen licht vangt.
              </p>
            </article>
            <article className="dim">
              <div className="dim-index">4D</div>
              <h2>Tijd</h2>
              <p>
                Tien jaar droom, vier jaar stilte, en deze week een eerste lijn terug op papier. De tijdlijn hieronder is die vierde dimensie.
              </p>
            </article>
            <article className="dim">
              <div className="dim-index">5D</div>
              <h2>Aanwezigheid</h2>
              <p>
                Beweeg je muis en er blijft een kort spoor van bladgoud achter. Jij die kijkt, deelt of geeft, maakt het werk af.
              </p>
            </article>
          </div>
        </section>

        <section className="section" id="verhaal">
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">Het verhaal</p>
              <h2>Een eerlijk spoor, geen medelijden.</h2>
              <p>
                Thomas vertelt het nuchter. Van de academie naar de bezorgroute, van stilstand naar een eerste nieuwe lijn.
              </p>
            </div>
            <ol className="timeline">
              <li>
                <div className="spine">
                  <span className="dot" />
                </div>
                <div className="beat">
                  <h3>De droom</h3>
                  <p>
                    Zo'n tien jaar geleden kwam Thomas naar Rotterdam vanwege zijn tekentalent en ging studeren aan de Willem de Kooning Academie. Hij ging samenwonen, maar na twee maanden in een jaarcontract liep de relatie stuk. Dat haalde de wind volledig uit zijn zeilen, waardoor hij zijn opleiding niet afmaakte.
                  </p>
                </div>
              </li>
              <li>
                <div className="spine">
                  <span className="dot" />
                </div>
                <div className="beat">
                  <h3>Vandaag</h3>
                  <p>
                    Thomas werkt hard in weer en wind als PostNL-bezorger en is eerlijk over hoe zwaar het financieel is. Tijdens het gesprek had hij nog €0,67 op zijn bankrekening en €1 in zijn portemonnee.
                  </p>
                </div>
              </li>
              <li>
                <div className="spine">
                  <span className="dot" />
                </div>
                <div className="beat">
                  <h3>Zijn hart op de juiste plek</h3>
                  <p>
                    Ondanks zijn eigen situatie kocht hij deze maand voor €71 een cadeau voor het dochtertje van zijn broer, zijn nichtje. Tot overmaat van ramp raakte dat pakketje ook nog eens kwijt.
                  </p>
                </div>
              </li>
            </ol>
            <div className="silence">
              <strong>Vier jaar zonder tekening.</strong>
              <span>De stilte tussen toen en deze week. Dat is de tijd die hij nu terugpakt.</span>
            </div>
            <ol className="timeline">
              <li>
                <div className="spine">
                  <span className="dot" />
                </div>
                <div className="beat">
                  <h3>Het keerpunt</h3>
                  <p>
                    Door depressie werkte hij vier jaar lang niet aan zijn tekeningen. Toen hij zijn oude werk onlangs terugkeek, stonden de tranen in zijn ogen: hij zag weer hoeveel talent en liefde erin zat. Eerder deze week pakte hij het tekenen voorzichtig weer op.
                  </p>
                </div>
              </li>
              <li>
                <div className="spine">
                  <span className="dot" />
                </div>
                <div className="beat">
                  <h3>De kunstenaar</h3>
                  <p>
                    Zijn artiestennaam Thomas vs. the Demiurge verwijst naar het oude begrip van de demiurg, de vakman of schepper van de materiële wereld. Een knipoog naar de kunstenaar die zijn eigen realiteit terugpakt. In zijn tekeningen verwerkt hij onder andere echt bladgoud.
                  </p>
                </div>
              </li>
            </ol>
            <figure className="quote-band">
              <blockquote className="quote">
                “Eerder deze week ben ik weer een beetje met een tekening begonnen, en gelijk voel ik echt weer een soort purpose.”
                <footer>Thomas Dekker</footer>
              </blockquote>
            </figure>
          </div>
        </section>

        <section className="section" id="video">
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">De ontmoeting</p>
              <h2>Iemand die even echt luisterde.</h2>
            </div>
            <div className="video-card">
              <MeetingFilm />
              <div className="video-copy">
                <p>
                  Joshua Alagbe kwam langs met een kerstpakket van Albert Heijn, voor iemand die buiten werkte in de kou. Wat bleef hangen was niet alleen het pakket, maar dat iemand even echt luisterde.
                </p>
                <p>
                  Precies terwijl ze stonden te praten begon het hard te regenen, en verscheen er een regenboog.
                </p>
                <a className="btn btn-ink" href={TIKTOK_URL} target="_blank" rel="noopener noreferrer">
                  Open het filmpje op TikTok <ArrowUpRight size={16} />
                </a>
                <p className="fine">Het gesprek zelf staat op TikTok, video door Joshua Alagbe (@joshua_alagbe).</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="werk">
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">Het werk</p>
              <h2>Bladgoud, met een stille hand.</h2>
              <p>
                Een portret van de route, en twee lijsten in de taal van zijn tekeningen: fijne lijn, veel stilte, echt bladgoud dat het licht vangt. Nieuw werk deelt hij op Instagram.
              </p>
            </div>
            <div className="works">
              {WORKS.map((work) => (
                <WorkFrame key={work.src} {...work} />
              ))}
            </div>
            <aside className="ig">
              <img
                className="ig-photo"
                src="/assets/thomas-portrait.jpg"
                alt=""
                width={184}
                height={184}
                loading="lazy"
              />
              <div>
                <p className="kicker">Instagram</p>
                <p>Volg zijn nieuwe werk en proces</p>
              </div>
              <a className="btn btn-line" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                Volg @thomasvsthedemiurge
              </a>
            </aside>

            <div className="order order-block" id="bestellen">
              <div className="section-head">
                <p className="kicker">Bestellen</p>
                <h2>Steun hem via het werk zelf.</h2>
                <p>
                  Hier kunnen bezoekers straks originele tekeningen of prints bestellen, zodat je Thomas direct via zijn kunst steunt.
                </p>
              </div>
              <div className="order-actions">
                <a className="btn btn-gold" href={ETSY_URL} target="_blank" rel="noopener noreferrer">
                  Bestellen via Etsy <ArrowUpRight size={16} />
                </a>
              </div>
              <p className="fine">
                Vragen over een werk of interesse in een tekening?{" "}
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                  Stuur een bericht via Instagram.
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className="section support" id="steun">
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">GoFundMe</p>
              <h2>Geef Thomas een beetje ademruimte</h2>
              <p>
                Geen grootse plannen of ingewikkelde doelen. Gewoon een mooi gebaar zodat Thomas boodschappen kan doen, iets leuks kan ondernemen, een fijne kerst heeft en met meer rust het nieuwe jaar in kan om weer te tekenen. Iedere bijdrage, hoe klein ook, is welkom. Kun je niets missen? Dan helpt het delen van deze pagina ook enorm.
              </p>
            </div>
            <GoFundMe />
            <div className="support-actions">
              <a className="btn btn-ink" href={GOFUNDME_URL} target="_blank" rel="noopener noreferrer">
                Direct doneren op GoFundMe
              </a>
              <button className="btn btn-line" type="button" onClick={() => void sharePage()}>
                Deel deze actie
              </button>
              <button className="btn btn-line" type="button" onClick={() => setInstallOpen(true)}>
                Installeer de pagina
              </button>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <p className="closing">
              Een klein cadeautje en even luisteren. Meer is het soms niet. Laten we er samen iets moois van maken.
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <InstallSheet open={installOpen} onClose={() => setInstallOpen(false)} />
    </>
  );
}
