import { useState } from "react";
import Icon from "../../../components/ui/Icon";

const QUESTIONS = [
  {
    question: "What is RideMate?",
    answer:
      "RideMate is a ride-sharing platform designed to connect passengers and verified drivers travelling in similar directions.",
  },
  {
    question: "How do I find a ride?",
    answer:
      "Enter your pickup and destination to find available rides or submit a ride request for drivers to consider.",
  },
  {
    question: "Can I offer rides as a driver?",
    answer:
      "Yes. Drivers can complete verification, publish their route and available seats, and connect with suitable passengers.",
  },
  {
    question: "Is driver verification required?",
    answer:
      "The RideMate platform is designed with a driver and vehicle verification process. Specific requirements are applied during verification.",
  },
  {
    question: "How is the ride fare calculated?",
    answer:
      "Fare details are intended to be transparent and shown as part of ride coordination. Final pricing depends on the offered route and trip terms.",
  },
  {
    question: "How does RideMate help make commuting affordable?",
    answer:
      "By matching people on similar routes, RideMate helps share travel costs and make daily commuting more economical.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number>(0);
  return (
    <section id="faq" className="bg-surface py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-ocean">
            FAQ
          </p>
          <h2 className="text-3xl font-bold leading-tight text-ink lg:text-4xl">
            Common questions
          </h2>
        </div>
        <div className="lg:col-span-8">
          {QUESTIONS.map((item, index) => {
            const open = openIndex === index;
            return (
              <div key={item.question} className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpenIndex(open ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
                  >
                    {item.question}
                    <Icon
                      name={open ? "remove" : "add"}
                      className="shrink-0 text-ocean"
                    />
                  </button>
                </h3>
                <div
                  id={`faq-panel-${index}`}
                  hidden={!open}
                  className="pb-5 pr-10 text-sm leading-6 text-ink-muted"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
