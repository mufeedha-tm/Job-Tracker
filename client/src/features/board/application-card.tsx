import { formatDate } from "../../lib/utils";
import type { Application } from "../applications/application-types";

const statusAccent: Record<Application["status"], string> = {
  Applied: "from-aqua/30 to-aqua/5",
  "Phone Screen": "from-gold/30 to-gold/5",
  Interview: "from-melon/35 to-melon/5",
  Offer: "from-lime/35 to-lime/5",
  Rejected: "from-danger/35 to-danger/5"
};

export function ApplicationCard({
  application,
  draggable,
  onClick,
  onDragStart
}: {
  application: Application;
  draggable: boolean;
  onClick: () => void;
  onDragStart: () => void;
}) {
  return (
    <button
      className={`group relative w-full overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-br ${statusAccent[application.status]} p-[1px] text-left transition hover:-translate-y-0.5 hover:border-white/20`}
      draggable={draggable}
      onClick={onClick}
      onDragStart={onDragStart}
      type="button"
    >
      <div className="rounded-[23px] bg-[#091424]/92 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-paper/40">{application.status}</p>
            <h3 className="mt-2 text-lg font-semibold text-paper">{application.company}</h3>
            <p className="text-sm text-paper/70">{application.role}</p>
          </div>
          <span className="rounded-full border border-white/10 px-2 py-1 text-[11px] text-paper/55">
            {formatDate(application.dateApplied)}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {application.seniority ? <span className="chip">{application.seniority}</span> : null}
          {application.location ? <span className="chip">{application.location}</span> : null}
          {application.requiredSkills.slice(0, 2).map((skill) => (
            <span className="chip" key={skill}>
              {skill}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}
