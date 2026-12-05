import { useState } from "react";
import Icon from "../../../components/ui/Icon";

type TabId = "passengers" | "drivers";

const TABS = [
  {
    id: "passengers" as TabId,
    label: "For Passengers",
    steps: [
      {
        icon: "pin_drop",
        title: "Enter trip details",
        text: "Enter your pickup and destination.",
      },
      {
        icon: "search",
        title: "Find available rides",
        text: "Find available rides or submit a ride request.",
      },
      {
        icon: "person_check",
        title: "Connect with a driver",
        text: "Connect with a suitable driver travelling your way.",
      },
      {
        icon: "commute",
        title: "Confirm and travel",
        text: "Confirm your ride and travel together.",
      },
    ],
  },
  {
    id: "drivers" as TabId,
    label: "For Drivers",
    steps: [
      {
        icon: "verified_user",
        title: "Complete verification",
        text: "Complete the driver verification process.",
      },
      {
        icon: "edit_road",
        title: "Publish your route",
        text: "Publish your route and available seats.",
      },
      {
        icon: "group",
        title: "Connect with passengers",
        text: "Connect with passengers travelling your way.",
      },
      {
        icon: "directions_car",
        title: "Start the journey",
        text: "Start the journey and earn from shared rides.",
      },
    ],
  },
];

export default function HowItWorks() {
  const [activeId, setActiveId] = useState<TabId>("passengers");
  const activeTab = TABS.find((tab) => tab.id === activeId) ?? TABS[0];

  return (
    <section id="how-it-works" className="bg-surface py-16 lg:py-24">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-9 px-5 lg:px-8">
        <div className="max-w-2xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-ocean">
            Simple coordination
          </p>
          <h2 className="text-balance text-3xl font-bold text-ink lg:text-4xl">
            How RideMate works
          </h2>
        </div>
        <div
          role="tablist"
          aria-label="How RideMate works"
          className="inline-flex rounded-xl border border-line bg-canvas p-1"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={tab.id === activeId}
              aria-controls={`panel-${tab.id}`}
              tabIndex={tab.id === activeId ? 0 : -1}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors lg:px-8 ${tab.id === activeId ? "bg-brand text-primary-foreground shadow-sm" : "text-ink-muted hover:text-ink"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div
          role="tabpanel"
          id={`panel-${activeTab.id}`}
          aria-labelledby={`tab-${activeTab.id}`}
          className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {activeTab.steps.map((step, index) => (
            <article
              key={step.title}
              className="relative flex h-full flex-col rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-tint text-ocean">
                  <Icon name={step.icon} className="text-2xl" />
                </span>
                <span className="text-sm font-bold text-ocean-cyan">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                {step.text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
