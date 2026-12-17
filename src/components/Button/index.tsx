import Link from "next/link";
import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  children: React.ReactNode;
}

const Button = ({ href, children, className, ...props }: ButtonProps) => {
  const baseStyles = "rounded-xl font-medium text-sm px-5 py-2.5 transition-all duration-200 inline-flex items-center justify-center active:scale-[0.98]";

  const primaryStyles = "bg-neutral-100 text-neutral-900 shadow-sm hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

  const combinedClassName = `${baseStyles} ${primaryStyles} ${className || ''}`;

  if (href) {
    return (
      <Link
        href={href}
        className={combinedClassName}
        {...(props as unknown as Omit<React.ComponentProps<typeof Link>, "href">)}
      >
        {children}
      </Link>
    );
  }

  return (
    <button className={combinedClassName} {...props}>
      {children}
    </button>
  );
};

export default Button;