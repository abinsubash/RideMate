import Icon from "../../../components/ui/Icon";

interface DriverApplicationStepperProps {
  currentStep: 1 | 2;
  firstStepComplete: boolean;
  secondStepComplete: boolean;
}

const steps = [
  {
    title: "Step 1 – Driving Licence",
    description: "Licence details, categories, document & UPI ID",
  },
  {
    title: "Step 2 – Vehicle Details",
    description: "Vehicle info, ownership & vehicle documents",
  },
];

export default function DriverApplicationStepper({
  currentStep,
  firstStepComplete,
  secondStepComplete,
}: DriverApplicationStepperProps) {
  const progress = secondStepComplete ? 100 : currentStep === 2 ? 75 : 50;

  return (
    <nav
      aria-label="Driver application steps"
      className="rounded-xl border border-driver-outline bg-white px-5 py-4 dark:bg-[#111C2E]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-driver-outline pb-3 dark:border-[#223250]">
        <span className="text-sm font-semibold text-driver-teal-deep dark:text-driver-teal">
          Step {currentStep} of 2 —{" "}
          {currentStep === 1 ? "Driving Licence" : "Vehicle Details"}
        </span>
        <span className="text-xs tabular-nums text-driver-muted dark:text-[#9FB0C3]">
          {progress}%
        </span>
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {steps.map((step, index) => {
          const number = (index + 1) as 1 | 2;
          const complete =
            (number === 1 && firstStepComplete) ||
            (number === 2 && secondStepComplete);
          const active = number === currentStep;
          return (
            <li key={step.title} className="flex items-center gap-3">
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  complete
                    ? "bg-driver-tint text-driver-teal-deep dark:bg-[#11332A] dark:text-[#34D399]"
                    : active
                      ? "bg-driver-teal-deep text-white dark:bg-driver-teal dark:text-[#0B1F33]"
                      : "bg-driver-canvas text-driver-muted dark:bg-[#162338] dark:text-[#9FB0C3]"
                }`}
              >
                {complete ? <Icon name="check" /> : number}
              </span>
              <div>
                <p className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]">
                  {step.title}
                </p>
                <p className="text-xs text-driver-muted dark:text-[#9FB0C3]">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
