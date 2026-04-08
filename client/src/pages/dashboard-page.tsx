import { useDeferredValue, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InputField, SelectField } from "../components/form-fields";
import { BriefcaseIcon, ShieldIcon, SparkIcon } from "../components/icons";
import { ThemeToggle } from "../components/theme-toggle";
import { Toast } from "../components/toast";
import { useAuth } from "../features/auth/auth-context";
import { ApplicationModal } from "../features/applications/application-modal";
import { listApplications, updateApplicationStatus } from "../features/applications/application-api";
import type { Application, ApplicationStatus } from "../features/applications/application-types";
import { STATUSES } from "../features/applications/application-types";
import { BoardColumn } from "../features/board/board-column";
import { daysSince, formatDate } from "../lib/utils";

function downloadCsv(applications: Application[]) {
  const headers = [
    "Company",
    "Role",
    "Status",
    "Date Applied",
    "Location",
    "Seniority",
    "Salary Range"
  ];

  const rows = applications.map((application) =>
    [
      application.company,
      application.role,
      application.status,
      application.dateApplied,
      application.location,
      application.seniority,
      application.salaryRange
    ]
      .map((value) => `"${String(value).replaceAll("\"", "\"\"")}"`)
      .join(",")
  );

  const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
    type: "text/csv;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `roleflow-applications-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function DashboardPage() {
  const { token, user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const deferredSearch = useDeferredValue(search);

  const applicationsQuery = useQuery({
    queryKey: ["applications"],
    queryFn: () => listApplications(token as string),
    enabled: Boolean(token)
  });

  const moveMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ApplicationStatus }) => {
      if (!token) {
        throw new Error("Missing auth token.");
      }

      return updateApplicationStatus(token, id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    }
  });

  const applications = applicationsQuery.data?.applications ?? [];
  const filteredApplications = applications.filter((application) => {
    const searchValue = deferredSearch.toLowerCase();
    const matchesSearch =
      application.company.toLowerCase().includes(searchValue) ||
      application.role.toLowerCase().includes(searchValue) ||
      application.notes.toLowerCase().includes(searchValue);

    const matchesStatus = statusFilter === "All" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const overdueFollowUps = filteredApplications.filter((application) => {
    if (application.status === "Offer" || application.status === "Rejected") {
      return false;
    }

    const baseDate = application.lastFollowUpDate ?? application.dateApplied;
    return daysSince(baseDate) >= 7;
  });

  const metrics = [
    {
      label: "Active pipeline",
      value: filteredApplications.filter((item) => item.status !== "Rejected").length,
      accent: "text-aqua"
    },
    {
      label: "Interviews + offers",
      value: filteredApplications.filter((item) => item.status === "Interview" || item.status === "Offer").length,
      accent: "text-gold"
    },
    {
      label: "Need follow-up",
      value: overdueFollowUps.length,
      accent: "text-melon"
    }
  ];

  function openCreateModal() {
    setSelectedApplication(null);
    setIsEditorOpen(true);
  }

  function openEditModal(application: Application) {
    setSelectedApplication(application);
    setIsEditorOpen(true);
  }

  function closeModal() {
    setIsEditorOpen(false);
    setSelectedApplication(null);
  }

  function handleDrop(status: ApplicationStatus) {
    if (!draggingId) {
      return;
    }

    moveMutation.mutate({ id: draggingId, status });
    setDraggingId(null);
  }

  return (
    <main className="min-h-screen px-4 py-5 text-paper lg:px-6">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <section className="glass-panel hero-glow relative overflow-hidden rounded-[34px] px-6 py-6 lg:px-8">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
            <div>
              <span className="chip">Assignment build with stretch goals included</span>
              <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-none text-paper lg:text-6xl">
                Turn job hunting into a cleaner operating system.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-paper/70">
                Welcome back, {user?.name}. Parse descriptions, refine resume bullets, and move each role through a board that actually feels alive.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <ThemeToggle />
              <button className="soft-button" onClick={() => downloadCsv(filteredApplications)} type="button">
                <SparkIcon className="h-4 w-4" />
                Export CSV
              </button>
              <button className="soft-button" onClick={logout} type="button">
                <ShieldIcon className="h-4 w-4" />
                Sign out
              </button>
              <button
                className="rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:bg-paper/90"
                onClick={openCreateModal}
                type="button"
              >
                <BriefcaseIcon className="mr-2 inline h-4 w-4" />
                Add application
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="grid gap-4 md:grid-cols-3">
              {metrics.map((metric) => (
                <div className="rounded-[24px] border border-white/10 bg-white/6 p-5" key={metric.label}>
                  <p className="text-xs uppercase tracking-[0.3em] text-paper/45">{metric.label}</p>
                  <p className={`mt-3 text-4xl font-semibold ${metric.accent}`}>{metric.value}</p>
                </div>
              ))}
            </div>

            <div className="glass-panel rounded-[28px] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-paper/45">Search + Filter</p>
              <div className="mt-4 grid gap-3 md:grid-cols-[1fr_220px]">
                <InputField
                  label="Search company, role, or notes"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search your pipeline..."
                  value={search}
                />
                <SelectField
                  label="Status filter"
                  onChange={(event) => setStatusFilter(event.target.value)}
                  options={["All", ...STATUSES]}
                  value={statusFilter}
                />
              </div>
            </div>
          </div>
        </section>

        {moveMutation.error ? <Toast message={(moveMutation.error as Error).message} tone="danger" /> : null}
        {applicationsQuery.error ? <Toast message={(applicationsQuery.error as Error).message} tone="danger" /> : null}

        <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="grid gap-4 xl:grid-cols-5">
            {applicationsQuery.isLoading ? (
              <div className="glass-panel col-span-full rounded-[30px] px-6 py-16 text-center text-paper/60">
                Loading your board...
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="glass-panel col-span-full rounded-[30px] px-6 py-16 text-center">
                <p className="text-xs uppercase tracking-[0.3em] text-paper/45">Empty State</p>
                <h2 className="mt-3 text-3xl font-semibold text-paper">No applications yet.</h2>
                <p className="mx-auto mt-3 max-w-xl text-sm text-paper/65">
                  Start by adding an application, paste a job description, and let AI fill in the structure for you.
                </p>
                <button
                  className="mt-6 rounded-full bg-melon px-5 py-3 text-sm font-semibold text-ink transition hover:bg-melon/90"
                  onClick={openCreateModal}
                  type="button"
                >
                  Add your first application
                </button>
              </div>
            ) : (
              STATUSES.map((status) => (
                <BoardColumn
                  applications={filteredApplications.filter((application) => application.status === status)}
                  key={status}
                  onCardClick={openEditModal}
                  onDragCard={setDraggingId}
                  onDropCard={handleDrop}
                  status={status}
                />
              ))
            )}
          </div>

          <aside className="space-y-4">
            <section className="glass-panel rounded-[30px] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-paper/45">Follow-up Reminders</p>
              <div className="mt-4 space-y-3">
                {overdueFollowUps.length > 0 ? (
                  overdueFollowUps.slice(0, 6).map((application) => (
                    <button
                      className="w-full rounded-[22px] border border-white/10 bg-white/6 p-4 text-left transition hover:border-white/20"
                      key={application.id}
                      onClick={() => openEditModal(application)}
                      type="button"
                    >
                      <p className="text-sm font-semibold text-paper">{application.company}</p>
                      <p className="text-sm text-paper/60">{application.role}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.22em] text-melon">
                        {daysSince(application.lastFollowUpDate ?? application.dateApplied)} days since contact
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-paper/55">No overdue follow-ups right now.</p>
                )}
              </div>
            </section>

            <section className="glass-panel rounded-[30px] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-paper/45">Recent Updates</p>
              <div className="mt-4 space-y-3">
                {applications.slice(0, 5).map((application) => (
                  <div className="rounded-[22px] border border-white/10 bg-white/6 p-4" key={application.id}>
                    <p className="text-sm font-semibold text-paper">{application.company}</p>
                    <p className="text-sm text-paper/60">{application.role}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.22em] text-paper/38">
                      Updated {formatDate(application.updatedAt)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </section>
      </div>

      <ApplicationModal onClose={closeModal} open={isEditorOpen} selectedApplication={selectedApplication} />
    </main>
  );
}
