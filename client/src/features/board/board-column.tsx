import type { Application, ApplicationStatus } from "../applications/application-types";
import { ApplicationCard } from "./application-card";

export function BoardColumn({
  status,
  applications,
  onDropCard,
  onCardClick,
  onDragCard
}: {
  status: ApplicationStatus;
  applications: Application[];
  onDropCard: (status: ApplicationStatus) => void;
  onCardClick: (application: Application) => void;
  onDragCard: (id: string) => void;
}) {
  return (
    <section
      className="glass-panel min-h-[380px] rounded-[30px] p-4"
      onDragOver={(event) => event.preventDefault()}
      onDrop={() => onDropCard(status)}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-paper/45">Stage</p>
          <h3 className="mt-1 text-lg font-semibold text-paper">{status}</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-sm text-paper/70">
          {applications.length}
        </span>
      </div>

      <div className="space-y-3">
        {applications.length > 0 ? (
          applications.map((application) => (
            <ApplicationCard
              application={application}
              draggable
              key={application.id}
              onClick={() => onCardClick(application)}
              onDragStart={() => onDragCard(application.id)}
            />
          ))
        ) : (
          <div className="rounded-[24px] border border-dashed border-white/12 px-4 py-8 text-center text-sm text-paper/45">
            Drop a role here or create a new one.
          </div>
        )}
      </div>
    </section>
  );
}
