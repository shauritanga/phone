import { Inbox } from "lucide-react";

export function EmptyState({ title = "No records found", description = "There is nothing to show for the current filters." }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <Inbox className="h-8 w-8 text-slate-300" />
      <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
    </div>
  );
}
