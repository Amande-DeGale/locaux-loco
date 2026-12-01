import { describe, expect, it } from "vitest";
import { ANNONCES_DEMO, filtrerAnnonces } from "../data/listings";

describe("filtrerAnnonces", () => {
  it("contient 15 annonces de démonstration", () => {
    expect(ANNONCES_DEMO).toHaveLength(15);
  });
  it("exclut les loyers non précisés quand un maximum est fixé", () => {
    const r = filtrerAnnonces(ANNONCES_DEMO, { max: 5000 });
    expect(r.some((a) => a.loyer_mensuel_cad == null)).toBe(false);
  });
  it("trie par prix croissant", () => {
    const r = filtrerAnnonces(ANNONCES_DEMO, { tri: "prix" });
    expect(r[0]?.loyer_mensuel_cad).toBe(575);
  });
  it("recherche sans accents", () => {
    expect(filtrerAnnonces(ANNONCES_DEMO, { q: "levis" }).map((a) => a.id)).toEqual(["demo-5"]);
  });
  it("filtre les animaux acceptés", () => {
    expect(filtrerAnnonces(ANNONCES_DEMO, { animaux: "oui" }).every((a) => a.animaux_statut === "oui")).toBe(true);
  });
});
