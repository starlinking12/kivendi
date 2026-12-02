import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";

const brandColors = [
  { name: "Emerald Green", value: "#10B981", className: "emerald" },
  { name: "Deep Navy", value: "#081B36", className: "navy" },
  { name: "Teal Blue", value: "#06B6D4", className: "teal" },
  { name: "Soft Mint", value: "#E6FFFA", className: "mint" },
  { name: "Cloud White", value: "#F8FAFC", className: "cloud" },
] as const;

const businessRules = [
  ["Money", "Integer kobo for NGN, with half-up rounding at defined boundaries"],
  ["Quantities", "Decimal strings with up to six fractional places"],
  ["Order totals", "Deterministic application code, never an AI response"],
  ["Approval", "An authorized person must approve consequential transactions"],
  ["AI control", "Copilot is the default mode, and AI starts paused"],
] as const;

export default function FoundationPage() {
  return (
    <>
      <header className="topbar">
        <div className="container topbar__inner">
          <span className="wordmark">Kivendi</span>
          <div className="topbar__links">
            <span className="topbar__label">Design System v1</span>
            <Link className="topbar__link" href="/login">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="container workspace">
        <section className="intro" aria-labelledby="foundation-title">
          <h1 id="foundation-title">One careful record for daily business.</h1>
          <p>
            Kivendi is being built for Nigerian merchants who manage orders,
            stock, customers and outstanding payments.
          </p>
          <div className="notice">
            <strong>Foundation preview</strong>
            Authentication and business transactions are not connected yet.
            This page verifies the design tokens and interface primitives.
          </div>
        </section>

        <div className="foundation-grid">
          <section aria-labelledby="rules-title">
            <div className="section-heading">
              <h2 id="rules-title">Rules the product keeps</h2>
              <p>Business integrity comes before automation.</p>
            </div>
            <dl className="rules-list">
              {businessRules.map(([term, description]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="palette-title">
            <div className="section-heading">
              <h2 id="palette-title">The supplied palette</h2>
              <p>Five fixed brand colors with semantic roles.</p>
            </div>
            <div className="swatch-grid">
              {brandColors.map((color) => (
                <figure className="swatch" key={color.value}>
                  <div
                    aria-hidden="true"
                    className={`swatch__sample swatch__sample--${color.className}`}
                  />
                  <figcaption>
                    <span>{color.name}</span>
                    <code>{color.value}</code>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </div>

        <section className="design-section" aria-labelledby="controls-title">
          <div className="section-heading">
            <h2 id="controls-title">Controls built for review</h2>
            <p>Reusable primitives with visible focus and error states.</p>
          </div>
          <div className="component-grid">
            <Panel aria-labelledby="buttons-title">
              <h3 id="buttons-title">Buttons</h3>
              <p>One clear primary action, with quieter alternatives.</p>
              <div className="component-stack">
                <div className="button-row">
                  <Button>Approve order</Button>
                  <Button variant="secondary">Record payment</Button>
                  <Button variant="quiet">Edit proposal</Button>
                </div>
                <div className="button-row">
                  <Button disabled>Approval unavailable</Button>
                </div>
              </div>
            </Panel>

            <Panel aria-labelledby="inputs-title">
              <h3 id="inputs-title">Order inputs</h3>
              <p>Labels and guidance stay visible beside the entered value.</p>
              <div className="component-stack">
                <Input
                  defaultValue="1.5"
                  hint="Use up to six decimal places for fractional products."
                  id="example-quantity"
                  inputMode="decimal"
                  label="Quantity"
                  name="quantity"
                />
                <Input
                  defaultValue="12.5"
                  error="Enter a whole number of kobo, not a naira decimal."
                  id="example-price"
                  inputMode="numeric"
                  label="Unit price in kobo"
                  name="unitPrice"
                />
              </div>
            </Panel>
          </div>
        </section>

        <section className="design-section" aria-labelledby="status-title">
          <div className="section-heading">
            <h2 id="status-title">Implementation boundaries</h2>
            <p>Current scope is separated from later milestones.</p>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">Current scope</th>
                  <th scope="col">Next required work</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Web foundation</td>
                  <td>Application shell and liveness endpoint</td>
                  <td>Authentication proof and session security</td>
                </tr>
                <tr>
                  <td>Tenant data</td>
                  <td>Initial Drizzle schema only</td>
                  <td>RLS policies and cross-tenant isolation tests</td>
                </tr>
                <tr>
                  <td>AI operations</td>
                  <td>Not connected</td>
                  <td>Provider approval and Phase 5 extraction workflow</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
