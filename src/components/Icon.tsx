"use client";
import { Icon as Iconify } from "@iconify/react";
import React from "react";

interface Props {
  icon: string;
  className?: string;
}

const Icon = ({ icon, className }: Props) => {
  if (icon === "custom:hackviser") {
    return (
      <div>
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
        >
          <path d="M2.8 4.5H5.5L7.9 8.8H11.0L12.5 11.4H9.4L13.3 18.2L12.0 20.5L2.8 4.5Z" />
          <path d="M18.5 4.5H21.2L14.6 16.0L13.3 13.7L18.5 4.5Z" />
        </svg>
      </div>
    );
  }

  return (
    <div>
      <Iconify icon={icon} className={className} />
    </div>
  );
};

export default Icon;
