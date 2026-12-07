"use client";

import React from "react";

interface IProps {
  label: string | React.ReactNode;
  onClick?: () => void;
  hover?: string;
  color?: "secondary" | "secondary-light" | "secondary-no-mode";
  className?: string;
}

export default function Button({
  label,
  hover,
  color = "secondary",
  className = "",
  onClick,
}: IProps) {
  return (
    <button
      type="button"
      title={hover}
      className={`${color} ${className} p-3 hover-primary flex gap-3 justify-center rounded-md text-smoll items-center transition-colors duration-300 ease-in-out cursor-pointer`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
