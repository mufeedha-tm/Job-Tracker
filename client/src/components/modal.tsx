import { useEffect, type ReactNode } from "react";

export function Modal({
  open,
  onClose,
  title,
  children
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 px-4 py-8 backdrop-blur-md">
      <button aria-label="Close modal" className="absolute inset-0" onClick={onClose} />
      <div className="glass-panel relative z-10 max-h-[92vh] w-full max-w-5xl overflow-auto border-white/12">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-ink/85 px-6 py-5 backdrop-blur-xl">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-paper/45">RoleFlow Editor</p>
            <h2 className="mt-1 text-2xl font-semibold text-paper">{title}</h2>
          </div>
          <button className="soft-button" onClick={onClose} type="button">
            Close
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
