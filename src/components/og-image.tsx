import React from "react";

export default function OgImage({
  title,
  description,
  url,
}: {
  title: string;
  description: string;
  url: string;
}) {
  return (
    <div
      style={{
        backgroundColor: "#171717",
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          height: "100%",
          width: "100%",
          backgroundImage:
            "linear-gradient(to right, #80808012 1px, transparent 1px), linear-gradient(to bottom, #80808012 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 60,
          fontSize: "2.25rem",
          lineHeight: 1,
          background: "#262626",
          border: "1px solid #404040",
          color: "#e5e5e5",
          padding: "0.9rem 1.6rem",
          borderRadius: 9999,
        }}
      >
        {`efek.me${url ? `/${url}` : ""}`}
      </div>
      <span
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          position: "absolute",
          bottom: 100,
          left: 60,
          width: "85%",
        }}
      >
        <div
          style={{
            display: "flex",
            color: "#fafafa",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <span
            style={{
              fontSize: "5rem",
              lineHeight: 1.05,
              fontWeight: 600,
            }}
          >
            {title}
          </span>
        </div>
        {description && (
          <span
            style={{
              fontSize: "2.25rem",
              color: "#a3a3a3",
              lineHeight: "2.85rem",
            }}
          >
            {description}
          </span>
        )}
      </span>
    </div>
  );
}
