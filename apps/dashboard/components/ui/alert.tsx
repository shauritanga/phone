import * as React from "react";
import { cn } from "../../lib/utils";

export function Alert({ className, tone = "slate", ...props }: React.HTMLAttributes<HTMLDivElement> & { tone?: "slate" | "red" | "green" | "amber" }) {
  return (
    <div
      className={cn(
        "rounded-md border px-4 py-3 text-sm",
        tone === "slate" && "border-slate-200 bg-slate-50 text-slate-700",
        tone === "red" && "border-red-200 bg-red-50 text-red-700",
        tone === "green" && "border-emerald-200 bg-emerald-50 text-emerald-700",
        tone === "amber" && "border-amber-200 bg-amber-50 text-amber-800",
        className
      )}
      {...props}
    />
  );
}
