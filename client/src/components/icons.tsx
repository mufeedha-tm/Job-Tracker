import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon(props: IconProps) {
  return <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} viewBox="0 0 24 24" {...props} />;
}

export function SunIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.8M12 18.7v2.8M4.9 4.9l2 2M17.1 17.1l2 2M2.5 12h2.8M18.7 12h2.8M4.9 19.1l2-2M17.1 6.9l2-2" />
    </BaseIcon>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M20 14.3A8.5 8.5 0 1 1 9.7 4a7 7 0 0 0 10.3 10.3Z" />
    </BaseIcon>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m12 3 1.9 4.5L18 9.4l-4.1 1.8L12 16l-1.9-4.8L6 9.4l4.1-1.9Z" />
      <path d="m18.5 14.8.8 1.9 1.8.8-1.8.8-.8 1.9-.8-1.9-1.8-.8 1.8-.8ZM4.8 14l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6Z" />
    </BaseIcon>
  );
}

export function BriefcaseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="6.5" width="18" height="13.5" rx="2.5" />
      <path d="M8.5 6.5V5A2 2 0 0 1 10.6 3h2.8a2 2 0 0 1 2.1 2v1.5M3 12h18" />
    </BaseIcon>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3.2 4.8 6v5.8c0 4.2 3 7.8 7.2 8.9 4.2-1.1 7.2-4.7 7.2-8.9V6Z" />
      <path d="m9.2 12.1 1.8 1.8 3.8-3.8" />
    </BaseIcon>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.7 19.5a7.8 7.8 0 0 1 14.6 0" />
    </BaseIcon>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m4.5 7 7.5 5.7L19.5 7" />
    </BaseIcon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="10" width="16" height="10" rx="2.5" />
      <path d="M8 10V7.5a4 4 0 1 1 8 0V10" />
    </BaseIcon>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M2.7 12s3.4-5.8 9.3-5.8 9.3 5.8 9.3 5.8-3.4 5.8-9.3 5.8S2.7 12 2.7 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </BaseIcon>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m3 3 18 18" />
      <path d="M10.7 6.4A9 9 0 0 1 12 6.2c5.9 0 9.3 5.8 9.3 5.8a17.8 17.8 0 0 1-2.8 3.5M6.6 8.6A17.9 17.9 0 0 0 2.7 12s3.4 5.8 9.3 5.8a9.2 9.2 0 0 0 4-.8" />
      <path d="M14.1 14.1a2.9 2.9 0 0 1-4.1-4.1" />
    </BaseIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m5 12.4 4.2 4.2L19 6.8" />
    </BaseIcon>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </BaseIcon>
  );
}
