import Icon from "../../../components/ui/Icon";

export default function AdminRecentActivity() {
  return (
    <section
      aria-labelledby="admin-recent-activity-title"
      className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6 dark:border-[#223250] dark:bg-[#111C2E]"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E6F4EF] text-[#006B5D] dark:bg-[#13353A] dark:text-[#2DD4BF]">
          <Icon name="history" className="text-xl" />
        </span>
        <div>
          <h2
            id="admin-recent-activity-title"
            className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]"
          >
            Recent platform activity
          </h2>
          <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
            Activity entries will appear here when an activity feed is
            available.
          </p>
        </div>
      </div>
      <div className="mt-5 flex min-h-32 flex-col items-center justify-center rounded-lg border border-dashed border-[#D8E5E1] bg-[#F7FAFC] px-4 text-center dark:border-[#223250] dark:bg-[#162338]">
        <Icon name="event_note" className="text-3xl text-[#8291A0]" />
        <p className="mt-2 text-sm font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
          No activity feed is connected
        </p>
        <p className="mt-1 text-xs text-[#8291A0] dark:text-[#70849A]">
          This section will show real platform events once an API is available.
        </p>
      </div>
    </section>
  );
}
