import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/auth-layout";
import { InputField } from "../components/form-fields";
import { ArrowRightIcon, EyeIcon, EyeOffIcon, LockIcon, MailIcon, ShieldIcon } from "../components/icons";
import { Toast } from "../components/toast";
import { useAuth } from "../features/auth/auth-context";
import { type LoginFieldErrors, validateLogin } from "../features/auth/auth-validation";

type LoginValues = {
  email: string;
  password: string;
};

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [values, setValues] = useState<LoginValues>({
    email: "",
    password: ""
  });
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function updateValue<Key extends keyof LoginValues>(key: Key, value: LoginValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setError("");
  }

  function validateOneField(field: keyof LoginValues) {
    const errors = validateLogin(values);
    setFieldErrors((current) => ({ ...current, [field]: errors[field] }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const errors = validateLogin(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
      navigate("/");
    } catch (submitError) {
      setError((submitError as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      formTitle="Welcome back"
      heading="Keep your job search momentum under one secure roof."
      subheading="Sign in to continue tracking applications, parsing new opportunities, and generating role-matched resume bullets."
    >
      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        {error ? <Toast message={error} tone="danger" /> : null}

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
          autoComplete="current-password"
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
          hint="Use the same credentials you created at signup."
          label="Password"
          onBlur={() => validateOneField("password")}
          onChange={(event) => updateValue("password", event.target.value)}
          placeholder="Enter your password"
          startIcon={<LockIcon className="h-4 w-4" />}
          type={showPassword ? "text" : "password"}
          value={values.password}
        />

        <button className="primary-button mt-1 w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Signing in..." : "Sign in to dashboard"}
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-paper/70">
        <p className="inline-flex items-center gap-2 font-medium text-paper/85">
          <ShieldIcon className="h-4 w-4 text-aqua" />
          Protected session
        </p>
        <p className="mt-1 text-xs leading-6 text-paper/62">
          Login endpoints are rate-limited and credentials are checked server-side before token issuance.
        </p>
      </div>

      <p className="mt-5 text-sm text-paper/60">
        Need an account?{" "}
        <Link className="font-semibold text-paper underline decoration-melon/60 underline-offset-4" to="/register">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
