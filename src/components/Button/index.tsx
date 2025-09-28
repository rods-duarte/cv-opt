import Link from "next/link";
import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  children: React.ReactNode;
}

const Button = ({ href, children, className, ...props }: ButtonProps) => {
  const baseStyles = "rounded-full font-semibold text-lg px-6 py-2 transition-colors duration-200 inline-flex items-center justify-center";

  const primaryStyles = "bg-sky-500 text-white hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";


  const combinedClassName = `${baseStyles} ${primaryStyles} ${className || ''}`;

  if (href) {
    return (
      <Link href={href} className={combinedClassName} {...(props as any)}>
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