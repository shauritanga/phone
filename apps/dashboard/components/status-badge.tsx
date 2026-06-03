import { Badge } from "./ui/badge";

export function StatusBadge({ value }: { value: string }) {
  const tone =
    value === "ACTIVE" || value === "PAID" || value === "ENROLLED" || value === "UNLOCKED" || value === "ACKNOWLEDGED"
      ? "green"
      : value === "OVERDUE" || value === "PARTIAL" || value === "PENDING" || value === "SENT"
        ? "amber"
        : value === "LOCKED" || value === "DEFAULTED" || value === "FAILED"
          ? "red"
          : "slate";
  return <Badge tone={tone}>{value.replaceAll("_", " ")}</Badge>;
}
