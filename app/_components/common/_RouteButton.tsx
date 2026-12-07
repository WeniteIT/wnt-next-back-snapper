import Link from "next/link";
import React from "react";

interface IProps {
  label: string | React.ReactNode;
  route: string;
  hover?: string;
  color?: "secondary" | "secondary-light" | "secondary-no-mode";
  className?: string;
}

/** A link styled like Button. */
export default function RouteButton({
  label,
  route,
  hover,
  color = "secondary",
  className = "",
}: IProps) {
  return (
    <Link
      href={route}
      title={hover}
      aria-label={hover}
      className={`${color} ${className} p-3 hover-primary flex gap-3 justify-center rounded-md text-smoll items-center transition-colors duration-300 ease-in-out cursor-pointer`}
    >
      {label}
    </Link>
  );
}
