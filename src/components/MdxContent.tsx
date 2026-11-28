import React from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";

function Video({ src, caption, poster, children, ...props }: any) {
  return (
    <div className="my-6 w-full">
      <video
        src={src}
        controls
        playsInline
        preload="metadata"
        poster={poster}
        className="w-full rounded-lg border border-border bg-black/60"
        {...props}
      >
        {children}
      </video>
      {caption && (
        <p className="mt-2 text-center text-xs text-muted">{caption}</p>
      )}
    </div>
  );
}

function CustomLink({ href = "", children, ...props }: any) {
  const isInternal =
    (typeof href === "string" && href.startsWith("/") && !href.startsWith("//")) ||
    (typeof href === "string" && href.startsWith("#"));
  const linkClasses =
    "text-blue-500 dark:text-sky-400 font-medium underline underline-offset-4 decoration-blue-500/40 hover:decoration-blue-500 dark:hover:text-sky-300 transition-colors";
  if (isInternal) {
    return (
      <a href={href} className={linkClasses} {...props}>
        {children}
      </a>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClasses}
      {...props}
    >
      {children}
    </a>
  );
}

function CustomTable({ children, ...props }: any) {
  return (
    <div className="my-6 w-full overflow-x-auto rounded-lg border border-border bg-card/40">
      <table className="w-full min-w-[500px] border-collapse text-left text-sm" {...props}>
        {children}
      </table>
    </div>
  );
}

function CustomImage({ src, alt, ...props }: any) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt || "Article image"}
      className="my-6 w-full rounded-lg border border-border object-cover"
      loading="lazy"
      {...props}
    />
  );
}

const components = {
  video: Video,
  Video,
  a: CustomLink,
  table: CustomTable,
  img: CustomImage,
};

export default function MdxContent({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
        },
      }}
      components={components}
    />
  );
}
