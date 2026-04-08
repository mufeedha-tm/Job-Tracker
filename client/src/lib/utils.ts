import clsx from "clsx";

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values);
}

export function formatDate(dateValue: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(dateValue));
}

export function daysSince(dateValue: string) {
  const ms = Date.now() - new Date(dateValue).getTime();
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}
