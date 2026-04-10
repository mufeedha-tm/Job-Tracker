import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/auth-layout";
import { InputField } from "../components/form-fields";
import {
  ArrowRightIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  ShieldIcon,
  UserIcon
} from "../components/icons";
import { Toast } from "../components/toast";
import { useAuth } from "../features/auth/auth-context";
import {
  passwordChecks,
  type RegisterFieldErrors,
  type RegisterFormValues,
  validateRegister
} from "../features/auth/auth-validation";

const passwordRules = [
  { key: "minLength", label: "At least 10 characters" },
  { key: "hasLowercase", label: "One lowercase letter" },
  { key: "hasUppercase", label: "One uppercase letter" },
  { key: "hasNumber", label: "One number" },
  { key: "hasSymbol", label: "One special character" }
] as const;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [values, setValues] = useState<RegisterFormValues>({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const checks = passwordChecks(values.password);

  function updateValue<Key extends keyof RegisterFormValues>(key: Key, value: RegisterFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setError("");
  }

  function validateOneField(field: keyof RegisterFormValues) {
    const errors = validateRegister(values);
    setFieldErrors((current) => ({ ...current, [field]: errors[field] }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const errors = validateRegister(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password
      });
      navigate("/");
    } catch (submitError) {
      setError((submitError as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      formTitle="Create account"
      heading="Launch a modern job-tracker workspace in under a minute."
      subheading="Set up your secure account once, then manage every application with AI-assisted insights and smoother follow-ups."
    >
      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        {error ? <Toast message={error} tone="danger" /> : null}

        <InputField
          autoComplete="name"
          error={fieldErrors.name}
          label="Full name"
          onBlur={() => validateOneField("name")}
          onChange={(event) => updateValue("name", event.target.value)}
          placeholder="Full Name"
          startIcon={<UserIcon className="h-4 w-4" />}
          value={values.name}
        />

        <InputField
          autoComplete="email"
          error={fieldErrors.email}
          label="Email address"
          onBlur={() => validateOneField("email")}
          onChange={(event) => updateValue("email", event.target.value)}
          placeholder="you@example.com"
          startIcon={<MailIcon className="h-4 w-4" />}
          type="email"
          value={values.email}
        />

        <InputField
          autoComplete="new-password"
          endAction={
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((current) => !current)}
              type="button"
            >
              {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            </button>
          }
          error={fieldErrors.password}
          label="Password"
          onBlur={() => validateOneField("password")}
          onChange={(event) => updateValue("password", event.target.value)}
          placeholder="Create a strong password"
          startIcon={<LockIcon className="h-4 w-4" />}
          type={showPassword ? "text" : "password"}
          value={values.password}
        />

        <InputField
          autoComplete="new-password"
          endAction={
            <button
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              onClick={() => setShowConfirmPassword((current) => !current)}
              type="button"
            >
              {showConfirmPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            </button>
          }
          error={fieldErrors.confirmPassword}
          label="Confirm password"
          onBlur={() => validateOneField("confirmPassword")}
          onChange={(event) => updateValue("confirmPassword", event.target.value)}
          placeholder="Repeat your password"
          startIcon={<LockIcon className="h-4 w-4" />}
          type={showConfirmPassword ? "text" : "password"}
          value={values.confirmPassword}
        />

        <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-paper/55">Password rules</p>
          <div className="mt-2 grid gap-2">
            {passwordRules.map((rule) => (
              <p className="inline-flex items-center gap-2 text-xs text-paper/75" key={rule.key}>
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full border ${
                    checks[rule.key] ? "border-lime/55 bg-lime/22 text-lime" : "border-white/20 text-paper/45"
                  }`}
                >
                  <CheckIcon className="h-3 w-3" />
                </span>
                {rule.label}
              </p>
            ))}
          </div>
        </div>

        <button className="primary-button w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Creating account..." : "Create secure account"}
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-paper/70">
        <p className="inline-flex items-center gap-2 font-medium text-paper/85">
          <ShieldIcon className="h-4 w-4 text-aqua" />
          Security first defaults
        </p>
        <p className="mt-1 text-xs leading-6 text-paper/62">
          Signup enforces stronger passwords and validates every field before your account is created.
        </p>
      </div>

      <p className="mt-5 text-sm text-paper/60">
        Already registered?{" "}
        <Link className="font-semibold text-paper underline decoration-aqua/70 underline-offset-4" to="/login">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
