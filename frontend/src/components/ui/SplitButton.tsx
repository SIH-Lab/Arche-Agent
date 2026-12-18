import Link from "next/link";
import React from "react";

type SplitVariant = "light-on-dark" | "dark-on-light" | "soft-on-light";

interface SplitButtonBaseProps {
  label: string;
  variant?: SplitVariant;
  fullWidth?: boolean;
  className?: string;
}

interface SplitLinkProps extends SplitButtonBaseProps {
  href: string;
  onClick?: () => void;
}

interface SplitActionProps extends SplitButtonBaseProps {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
}

export type SplitButtonProps = SplitLinkProps | SplitActionProps;

const VARIANT_CLASSES: Record<SplitVariant, { pill: string; arrow: string }> = {
  "light-on-dark": {
    pill: "bg-white text-[#1c1c1e] group-hover:bg-[#f5f5f6]",
    arrow: "bg-white text-[#1c1c1e] border-l border-[#eeeef0] group-hover:bg-[#f5f5f6]",
  },
  "dark-on-light": {
    pill: "bg-[#1c1c1e] text-white group-hover:bg-[#2a2a2d]",
    arrow: "bg-[#1c1c1e] text-white border-l border-white/15 group-hover:bg-[#2a2a2d]",
  },
  "soft-on-light": {
    pill: "bg-[#f5f5f6] text-[#1c1c1e] group-hover:bg-[#eaeaea]",
    arrow: "bg-[#f5f5f6] text-[#1c1c1e] border-l border-[#e2e2e5] group-hover:bg-[#eaeaea]",
  },
};

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function SplitButton(props: SplitButtonProps) {
  const { label, variant = "dark-on-light", fullWidth = false, className = "" } = props;
  const styles = VARIANT_CLASSES[variant];
  const widthClass = fullWidth ? "w-full" : "";
  const pillFlex = fullWidth ? "flex-1" : "";

  const content = (
    <>
      <span className={`arche-split-pill ${styles.pill} ${pillFlex}`}>{label}</span>
      <span className={`arche-split-arrow ${styles.arrow}`}>
        <ArrowIcon />
      </span>
    </>
  );

  const sharedClasses = `group arche-split-cta focus-visible:ring-2 focus-visible:ring-[#b1715b] focus-visible:ring-offset-2 ${widthClass} ${className}`;

  if (typeof props.href === "string") {
    return (
      <Link href={props.href} onClick={props.onClick} className={sharedClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={props.onClick}
      className={`${sharedClasses} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {content}
    </button>
  );
}
