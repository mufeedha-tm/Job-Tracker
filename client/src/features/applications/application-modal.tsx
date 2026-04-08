import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InputField, SelectField, TextareaField } from "../../components/form-fields";
import { Modal } from "../../components/modal";
import { Toast } from "../../components/toast";
import { useAuth } from "../auth/auth-context";
import {
  createApplication,
  deleteApplication,
  parseJobDescription,
  updateApplication
} from "./application-api";
import type { Application, ApplicationFormValues } from "./application-types";
import { STATUSES } from "./application-types";

function createInitialValues(application?: Application): ApplicationFormValues {
  if (!application) {
    return {
      company: "",
      role: "",
      jobDescription: "",
      jdLink: "",
      notes: "",
      dateApplied: new Date().toISOString().slice(0, 10),
      status: "Applied",
      salaryRange: "",
      requiredSkills: [],
      niceToHaveSkills: [],
      seniority: "",
      location: "",
      resumeSuggestions: [],
      lastFollowUpDate: ""
    };
  }

  return {
    company: application.company,
    role: application.role,
    jobDescription: application.jobDescription,
    jdLink: application.jdLink,
    notes: application.notes,
    dateApplied: application.dateApplied.slice(0, 10),
    status: application.status,
    salaryRange: application.salaryRange,
    requiredSkills: application.requiredSkills,
    niceToHaveSkills: application.niceToHaveSkills,
    seniority: application.seniority,
    location: application.location,
    resumeSuggestions: application.resumeSuggestions,
    lastFollowUpDate: application.lastFollowUpDate?.slice(0, 10) ?? ""
  };
}

export function ApplicationModal({
  open,
  onClose,
  selectedApplication
}: {
  open: boolean;
  onClose: () => void;
  selectedApplication?: Application | null;
}) {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const [values, setValues] = useState<ApplicationFormValues>(createInitialValues(selectedApplication ?? undefined));
  const [formError, setFormError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    setValues(createInitialValues(selectedApplication ?? undefined));
    setFormError("");
  }, [selectedApplication, open]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!token) {
        throw new Error("Missing auth token.");
      }

      if (selectedApplication) {
        return updateApplication(token, selectedApplication.id, values);
      }

      return createApplication(token, values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      onClose();
    },
    onError: (error: Error) => setFormError(error.message)
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!token || !selectedApplication) {
        throw new Error("Missing application context.");
      }

      return deleteApplication(token, selectedApplication.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      onClose();
    },
    onError: (error: Error) => setFormError(error.message)
  });

  const parseMutation = useMutation({
    mutationFn: async () => {
      if (!token) {
        throw new Error("Missing auth token.");
      }

      if (!values.jobDescription.trim()) {
        throw new Error("Paste a job description before parsing.");
      }

      return parseJobDescription(token, values.jobDescription);
    },
    onSuccess: (payload) => {
      setValues((current) => ({
        ...current,
        company: payload.company || current.company,
        role: payload.role || current.role,
        requiredSkills: payload.requiredSkills,
        niceToHaveSkills: payload.niceToHaveSkills,
        seniority: payload.seniority,
        location: payload.location,
        resumeSuggestions: payload.resumeSuggestions
      }));
      setFormError("");
    },
    onError: (error: Error) => setFormError(error.message)
  });

  function updateValue<Key extends keyof ApplicationFormValues>(key: Key, value: ApplicationFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function updateTags(key: "requiredSkills" | "niceToHaveSkills", value: string) {
    updateValue(
      key,
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    );
  }

  async function copySuggestion(text: string, index: number) {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex(null), 1200);
  }

  return (
    <Modal
      onClose={onClose}
      open={open}
      title={selectedApplication ? `Edit ${selectedApplication.company}` : "New AI-assisted application"}
    >
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-5">
          <div className="glass-panel hero-glow relative overflow-hidden p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-paper/45">AI Intake</p>
                <h3 className="mt-2 text-2xl font-semibold text-paper">Paste the job description and let AI draft the structure.</h3>
                <p className="mt-2 max-w-2xl text-sm text-paper/65">
                  We extract company, role, skills, seniority, location, and role-specific resume bullets in one pass.
                </p>
              </div>
              <button
                className="rounded-full bg-melon px-5 py-3 text-sm font-semibold text-ink transition hover:bg-melon/90"
                disabled={parseMutation.isPending}
                onClick={() => parseMutation.mutate()}
                type="button"
              >
                {parseMutation.isPending ? "Parsing..." : "Parse with AI"}
              </button>
            </div>

            <TextareaField
              className="mt-5"
              label="Job description"
              onChange={(event) => updateValue("jobDescription", event.target.value)}
              placeholder="Paste the full JD here..."
              value={values.jobDescription}
            />
          </div>

          {formError ? <Toast message={formError} tone="danger" /> : null}

          <div className="grid gap-4 md:grid-cols-2">
            <InputField
              label="Company"
              onChange={(event) => updateValue("company", event.target.value)}
              value={values.company}
            />
            <InputField
              label="Role"
              onChange={(event) => updateValue("role", event.target.value)}
              value={values.role}
            />
            <SelectField
              label="Status"
              onChange={(event) => updateValue("status", event.target.value as ApplicationFormValues["status"])}
              options={[...STATUSES]}
              value={values.status}
            />
            <InputField
              label="Date applied"
              onChange={(event) => updateValue("dateApplied", event.target.value)}
              type="date"
              value={values.dateApplied}
            />
            <InputField
              label="Location"
              onChange={(event) => updateValue("location", event.target.value)}
              value={values.location}
            />
            <InputField
              label="Seniority"
              onChange={(event) => updateValue("seniority", event.target.value)}
              value={values.seniority}
            />
            <InputField
              label="Salary range"
              onChange={(event) => updateValue("salaryRange", event.target.value)}
              placeholder="$120k - $140k"
              value={values.salaryRange}
            />
            <InputField
              label="JD link"
              onChange={(event) => updateValue("jdLink", event.target.value)}
              placeholder="https://..."
              value={values.jdLink}
            />
            <InputField
              label="Last follow-up date"
              onChange={(event) => updateValue("lastFollowUpDate", event.target.value)}
              type="date"
              value={values.lastFollowUpDate}
            />
            <InputField
              className="md:col-span-2"
              hint="Separate with commas."
              label="Required skills"
              onChange={(event) => updateTags("requiredSkills", event.target.value)}
              value={values.requiredSkills.join(", ")}
            />
            <InputField
              className="md:col-span-2"
              hint="Separate with commas."
              label="Nice-to-have skills"
              onChange={(event) => updateTags("niceToHaveSkills", event.target.value)}
              value={values.niceToHaveSkills.join(", ")}
            />
          </div>

          <TextareaField
            label="Notes"
            onChange={(event) => updateValue("notes", event.target.value)}
            placeholder="Interview prep notes, recruiter context, questions to revisit..."
            value={values.notes}
          />
        </div>

        <div className="space-y-5">
          <div className="glass-panel p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-paper/45">Extracted Skills</p>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-sm font-medium text-paper">Required skills</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {values.requiredSkills.length > 0 ? (
                    values.requiredSkills.map((skill) => (
                      <span className="chip" key={skill}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-paper/45">Nothing extracted yet.</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-paper">Nice to have</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {values.niceToHaveSkills.length > 0 ? (
                    values.niceToHaveSkills.map((skill) => (
                      <span className="chip" key={skill}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-paper/45">AI will add optional strengths here.</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-paper/45">Resume Suggestions</p>
                <h3 className="mt-2 text-lg font-semibold text-paper">Role-specific bullets</h3>
              </div>
              <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-paper/55">
                {values.resumeSuggestions.length}/5
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {values.resumeSuggestions.length > 0 ? (
                values.resumeSuggestions.map((suggestion, index) => (
                  <div className="rounded-[22px] border border-white/10 bg-white/5 p-4" key={`${suggestion}-${index}`}>
                    <p className="text-sm leading-6 text-paper/78">{suggestion}</p>
                    <div className="mt-3 flex justify-end">
                      <button
                        className="soft-button"
                        onClick={() => void copySuggestion(suggestion, index)}
                        type="button"
                      >
                        {copiedIndex === index ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-paper/45">
                  Tailored resume bullets will appear here after the AI parser runs.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {selectedApplication ? (
              <button
                className="soft-button border-danger/20 bg-danger/10 text-danger hover:bg-danger/15"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate()}
                type="button"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            ) : (
              <span className="text-sm text-paper/45">The card will start in the selected stage once saved.</span>
            )}

            <button
              className="rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:bg-paper/90"
              disabled={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
              type="button"
            >
              {saveMutation.isPending ? "Saving..." : selectedApplication ? "Save changes" : "Create application"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
