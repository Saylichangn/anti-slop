import { describe, expect, test } from "bun:test";
import { BASE_SPEC } from "../../design-system/defaults";
import { readCssSignals, siteToSpec, type ParsedSite } from "../website";

const CSS = `
  body { background:#F3F1EC; color:#1B1A17; font-family:"Libre Baskerville", Georgia, serif; font-size:17px; line-height:1.7; }
  h1 { font-size:64px; font-weight:400; }
  h2 { font-size:34px; }
  .btn { background: rgb(180,83,46); color:#FFF8F1; border-radius:2px; font-family: Inter, sans-serif; }
  .card { border-radius:0px; border:1px solid #1B1A17; }
  section { padding-top:96px; padding-bottom:96px; }
`;

describe("css signals", () => {
  const signals = readCssSignals(CSS);

  test("finds the page background and text colour", () => {
    expect(signals.top(signals.buckets.bg, "#FFFFFF")).toBe("#F3F1EC");
    expect(signals.top(signals.buckets.fg, "#000000")).toBe("#1B1A17");
  });

  test("reads rgb() as hex", () => {
    const colours = [...signals.buckets.bg.keys()];
    expect(colours).toContain("#B4532E");
  });

  test("finds the body size, the radius and the section padding", () => {
    expect(signals.modeNumber(signals.sizes)).toBe(17);
    expect(signals.modeNumber(signals.radii)).toBe(2);
    expect(signals.modeNumber(signals.paddings)).toBe(96);
  });

  test("finds the font families without quotes", () => {
    expect([...signals.families.keys()]).toContain("Libre Baskerville");
    expect([...signals.families.keys()]).toContain("Inter");
  });
});

describe("site to specification", () => {
  const site: ParsedSite = {
    title: "Ferro Steelworks",
    description: "Precision steel fabrication.",
    colors: BASE_SPEC.colors,
    typography: { display: "Fraunces", heading: "Fraunces", body: "Inter", bodySize: 17, scale: 1.3 },
    shape: { card: 0, button: 0, input: 0, image: 0 },
    spacing: { section: 96 },
    navItems: ["Work", "About", "Contact"],
    sections: [
      {
        id: "sec_hero",
        type: "hero",
        visible: true,
        variant: "split",
        heading: "Steel, shaped with intent.",
        body: "Precision fabrication for architects.",
        cta: "Request a quote",
      },
    ],
    assets: [],
    report: { sections: 1, fonts: ["Fraunces"], colours: ["#FFFFFF"], images: 0, warnings: [] },
  };

  test("the imported page becomes the only page and keeps its content", () => {
    const spec = siteToSpec(site, BASE_SPEC);
    expect(spec.pages.length).toBe(1);
    expect(spec.pages[0].sections[0].heading).toBe("Steel, shaped with intent.");
    expect(spec.pages[0].sections[0].cta).toBe("Request a quote");
  });

  test("tokens, type, spacing and menu come from the import", () => {
    const spec = siteToSpec(site, BASE_SPEC);
    expect(spec.typography.heading).toBe("Fraunces");
    expect(spec.typography.bodySize).toBe(17);
    expect(spec.shape.card).toBe(0);
    expect(spec.spacing.section).toBe(96);
    expect(spec.layout.navItems).toEqual(["Work", "About", "Contact"]);
    expect(spec.theme.id).toBe("imported");
    expect(spec.version).toBe(1);
  });

  test("the title becomes the project and the brand", () => {
    const spec = siteToSpec(site, BASE_SPEC);
    expect(spec.brief.name).toBe("Ferro Steelworks");
    expect(spec.branding.name).toBe("Ferro Steelworks");
    expect(spec.seo.title).toBe("Ferro Steelworks");
  });
});
