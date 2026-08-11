import Link from "next/link";
import { BrandMark, Icon } from "@/components/ui/Icon";
import { FeatureArt, WirePlanes } from "@/components/site/Art";
import { BASE_SPEC } from "@/lib/design-system/defaults";
import { handoff } from "@/lib/design-system/handoff";

const STEPS = [
  { n: "01", title: "Describe the project", body: "Category, purpose, audience, or import a URL and keep the existing content." },
  { n: "02", title: "Set the direction", body: "Theme, palette, type, icons, grid, spacing, shape, motion. Each one writes a token." },
  { n: "03", title: "Shape the structure", body: "Pages, sections, order. Add, hide, reorder, edit the copy." },
  { n: "04", title: "Hand it over", body: "One line, the selected options, and a brief your coding agent can follow." },
];

const FEATURES = [
  {
    title: "A specification, not a prompt",
    body: "Every choice becomes a typed token. The canvas, the checks and the handoff read the same file.",
  },
  {
    title: "The preview tells the truth",
    body: "It renders the tokens themselves — not a screenshot of an idea. Change a radius, see that radius.",
  },
  {
    title: "Checks that explain",
    body: "Contrast, spacing, repetition, placeholder copy. Each finding shows the location and the reason.",
  },
  {
    title: "Nothing is decided for you",
    body: "No hidden rewrite of your fonts or colours. Creative freedom is a switch, not a default.",
  },
];

export default function LandingPage() {
  const example = handoff(BASE_SPEC);

  return (
    <div className="lp">
      <header className="lp-nav">
        <Link href="/" className="brand" aria-label="Anti-Slop home">
          <BrandMark />
          Anti-Slop
        </Link>
        <nav className="lp-nav-links" aria-label="Primary">
          <a href="#workflow">Workflow</a>
          <a href="#control">Control</a>
          <a href="#handoff">Handoff</a>
        </nav>
        <div className="lp-nav-actions">
          <span className="chip">
            <b>v0.4</b> spec engine
          </span>
          <Link href="/studio" className="btn sm">
            Open the studio
            <Icon name="arrow" size={13} />
          </Link>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-hero-inner">
          <div className="lp-hero-copy">
            <div className="lp-tagrow">
              <span className="chip">Human-directed</span>
              <span className="chip">Design tokens</span>
              <span className="chip">No template output</span>
            </div>
            <h1 className="lp-h1">
              <span>Decide the design</span>
              <span>
                <em>before AI touches it.</em>
              </span>
            </h1>
            <p className="lp-lede">
              Anti-Slop is a design studio for websites you will actually ship. You choose the theme, colour,
              type, layout and motion. The studio writes a specification, renders it, checks it, and gives you
              the line to paste into a coding agent.
            </p>
            <div className="lp-actions">
              <Link href="/studio" className="btn lg">
                Start a project
                <Icon name="arrow" size={14} />
              </Link>
              <a href="#handoff" className="btn ghost lg">
                See the handoff
              </a>
            </div>
            <div className="lp-metaline">
              <span>
                <i />
                25 themes
              </span>
              <span>
                <i />
                40 palettes
              </span>
              <span>
                <i />
                173 typefaces
              </span>
              <span>
                <i />
                16 patterns and 6 textures
              </span>
            </div>
          </div>
          <div className="lp-art">
            <WirePlanes />
          </div>
        </div>
      </section>

      <div className="lp-trust">
        <div className="lp-trust-inner">
          <span className="lp-trust-label">You control</span>
          <ul>
            <li>Theme</li>
            <li>Colour</li>
            <li>Typography</li>
            <li>Layout</li>
            <li>Components</li>
            <li>Motion</li>
            <li>Structure</li>
          </ul>
        </div>
      </div>

      <section className="lp-band-light" id="control">
        <div className="lp-inner">
          <span className="eyebrow">The problem</span>
          <h2 className="lp-h2" style={{ marginTop: 14 }}>
            Built for the decisions
            <br />
            <em>that actually change a page.</em>
          </h2>
          <p className="lp-sub">
            Most generated sites fail in the same four places. Each one is a decision nobody made.
          </p>
          <div className="lp-features">
            {FEATURES.map((f, i) => (
              <div className="lp-feature" key={f.title}>
                <div className="lp-feature-art">
                  <FeatureArt variant={i as 0 | 1 | 2 | 3} />
                </div>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-band-dark" id="workflow">
        <div className="lp-inner">
          <span className="eyebrow">The workflow</span>
          <h2 className="lp-h2" style={{ marginTop: 14, color: "#f2f5fa" }}>
            Two teams, one brief,
            <br />
            <em>two different sites.</em>
          </h2>
          <p className="lp-sub" style={{ color: "#a3adbd" }}>
            The same content with a different specification must produce a different website. If it does not,
            the tool has failed.
          </p>

          <div className="lp-compare">
            <div className="lp-compare-card" data-variant="before">
              <div className="lp-compare-head">
                <span className="eyebrow">Unspecified</span>
                <span className="chip">generic</span>
              </div>
              <div className="lp-preview-strip">
                <div className="skel" style={{ width: "42%" }} />
                <div className="skel accent" style={{ width: "78%", height: 18 }} />
                <div className="skel" style={{ width: "62%" }} />
                <div className="skel block" />
              </div>
              <div className="lp-preview-strip row" style={{ marginTop: 10 }}>
                <div className="skel block" style={{ height: 42 }} />
                <div className="skel block" style={{ height: 42 }} />
                <div className="skel block" style={{ height: 42 }} />
              </div>
              <ul>
                <li>
                  <span>01</span> One radius on every card
                </li>
                <li>
                  <span>02</span> Gradient behind the heading
                </li>
                <li>
                  <span>03</span> Three voices, one page
                </li>
              </ul>
            </div>

            <div className="lp-compare-card">
              <div className="lp-compare-head">
                <span className="eyebrow">Specified</span>
                <span className="chip">
                  <b>{BASE_SPEC.theme.name}</b>
                </span>
              </div>
              <div className="lp-preview-strip">
                <div className="skel" style={{ width: "26%", background: "rgba(154,162,179,0.3)" }} />
                <div className="skel" style={{ width: "86%", height: 18, background: "rgba(242,244,248,0.7)" }} />
                <div className="skel" style={{ width: "54%", background: "rgba(242,244,248,0.35)" }} />
                <div className="skel block" style={{ background: "rgba(74,108,255,0.16)", border: "1px solid rgba(74,108,255,0.3)" }} />
              </div>
              <div className="lp-preview-strip row" style={{ marginTop: 10 }}>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="skel block"
                    style={{ height: 42, background: "rgba(74,108,255,0.08)", border: "1px solid rgba(74,108,255,0.22)" }}
                  />
                ))}
              </div>
              <ul>
                <li>
                  <span>01</span> Card 12px, button 8px, input 8px
                </li>
                <li>
                  <span>02</span> One light source, stated in tokens
                </li>
                <li>
                  <span>03</span> Inter for structure, Inter for reading
                </li>
              </ul>
            </div>
          </div>

          <div className="lp-steps">
            {STEPS.map((s) => (
              <div className="lp-step" key={s.n}>
                <div className="n">{s.n}</div>
                <h4>{s.title}</h4>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-band-light" id="handoff" style={{ background: "linear-gradient(180deg,#eef2f8,#e4eaf4)" }}>
        <div className="lp-inner">
          <span className="eyebrow">The handoff</span>
          <h2 className="lp-h2" style={{ marginTop: 14 }}>
            In the end, you get
            <br />
            <em>one line and one brief.</em>
          </h2>
          <p className="lp-sub">
            The summary line states what you built. Beside it, every option you selected. Below it, the brief
            your coding agent receives.
          </p>

          <div
            style={{
              marginTop: 32,
              display: "grid",
              gridTemplateColumns: "minmax(0,1fr) auto",
              gap: 24,
              alignItems: "start",
              border: "1px solid rgba(10,14,21,0.14)",
              borderRadius: 10,
              background: "#f7f9fc",
              padding: 22,
            }}
            className="lp-handoff-demo"
          >
            <div>
              <span className="eyebrow" style={{ color: "#5b6b85" }}>
                This is what you will paste to your coding agent
              </span>
              <p style={{ marginTop: 10, fontSize: 15, lineHeight: 1.55, color: "#0a0e15", maxWidth: "62ch" }}>
                {example.summary}
              </p>
              <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
                <Link href="/studio" className="btn">
                  Build your own
                  <Icon name="arrow" size={13} />
                </Link>
              </div>
            </div>
            <div style={{ display: "grid", gap: 1, background: "rgba(10,14,21,0.12)", minWidth: 220 }}>
              {example.chips.slice(0, 6).map((c) => (
                <div key={c.label} style={{ background: "#f7f9fc", padding: "7px 10px" }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: "#5b6b85" }}>
                    {c.label}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#0a0e15", marginTop: 2 }}>{c.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="lp-cta">
        <span className="eyebrow">Start</span>
        <h2 style={{ marginTop: 14 }}>
          Pick the direction.
          <br />
          Keep it.
        </h2>
        <p className="lp-sub" style={{ margin: "16px auto 0", textAlign: "center" }}>
          The studio is free to open. No account needed, and your project is saved in this browser.
        </p>
        <div className="lp-actions">
          <Link href="/studio" className="btn lg">
            Open the studio
            <Icon name="arrow" size={14} />
          </Link>
        </div>
      </section>

      <footer className="lp-foot">
        <div className="lp-foot-inner">
          <div className="brand small">
            <BrandMark size={15} />
            Anti-Slop
          </div>
          <div className="lp-foot-links">
            <a href="#control">Control</a>
            <a href="#workflow">Workflow</a>
            <a href="#handoff">Handoff</a>
            <Link href="/studio">Studio</Link>
          </div>
          <span className="mono" style={{ fontSize: 10.5 }}>
            Human controls the design. AI executes it.
          </span>
        </div>
      </footer>
    </div>
  );
}
