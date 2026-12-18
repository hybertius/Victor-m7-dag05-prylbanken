// Steg 3 · Data från ett API. useEffect kör kod EFTER att komponenten ritats: här startar vi hämtningen.
// Appen hämtar nu från /prylar.json istället för att använda den lokala listan.
import { useEffect, useState } from "react";
import Layout from "./components/Layout.tsx";
import Prylar from "./components/Prylar.tsx";
import Filter from "./components/Filter.tsx";
import Card from "./components/Card.tsx";
import Laddar from "./components/Laddar.tsx";
import Felmeddelande from "./components/Felmeddelande.tsx";
import { hamtaPrylar } from "./api/prylar.ts";
import { toggleFavorit } from "./utils/favoriter.ts";
import { filtreraPrylar, tomtFilter } from "./utils/filter.ts";
import type { Filter as FilterTyp, Hamtning } from "./types.ts";

export default function App() {
  const [favoriter, setFavoriter] = useState<number[]>([]);
  const [filter, setFilter] = useState<FilterTyp>(tomtFilter);
  const [hamtning, setHamtning] = useState<Hamtning>({ status: "laddar" });
  const [forsok, setForsok] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    hamtaPrylar(controller.signal)
      .then((prylar) => setHamtning({ status: "klar", prylar }))
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setHamtning({
          status: "fel",
          meddelande: err instanceof Error ? err.message : "Något gick fel",
        });
      });
    return () => controller.abort();
  }, [forsok]);

  function forsokIgen() {
    setHamtning({ status: "laddar" });
    setForsok(forsok + 1);
  }

  function hanteraToggle(id: number) {
    setFavoriter(toggleFavorit(favoriter, id));
  }

  const synliga = hamtning.status === "klar" ? filtreraPrylar(hamtning.prylar, filter) : [];

  return (
    <Layout antalFavoriter={favoriter.length}>
      {hamtning.status === "laddar" ? (
        <Laddar />
      ) : hamtning.status === "fel" ? (
        <Felmeddelande meddelande={hamtning.meddelande} onForsokIgen={forsokIgen} />
      ) : (
        <>
          <Filter filter={filter} onChange={setFilter} />
          <p className="antal" aria-live="polite">
            Visar {synliga.length} av {hamtning.prylar.length} prylar
          </p>
          {synliga.length === 0 ? (
            <p>Inga prylar matchar dina filter.</p>
          ) : (
            <Prylar prylar={synliga} favoriter={favoriter} onToggleFavorit={hanteraToggle} />
          )}
          <Card rubrik="Så funkar det">
            <ol>
              <li>Hitta en pryl hos en granne.</li>
              <li>Tryck på Låna.</li>
              <li>Hämta, använd och lämna tillbaka.</li>
            </ol>
          </Card>
        </>
      )}
    </Layout>
  );
}
