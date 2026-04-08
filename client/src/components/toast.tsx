export function Toast({
  message,
  tone = "neutral"
}: {
  message: string;
  tone?: "neutral" | "success" | "danger";
}) {
  const toneClasses =
    tone === "success"
      ? "border-lime/30 bg-lime/14 text-lime"
      : tone === "danger"
        ? "border-danger/30 bg-danger/12 text-danger"
        : "border-white/14 bg-white/10 text-paper";

  return <div className={`animate-reveal rounded-2xl border px-4 py-3 text-sm ${toneClasses}`}>{message}</div>;
}
