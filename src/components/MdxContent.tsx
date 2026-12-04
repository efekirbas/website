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
    "break-words text-blue-500 dark:text-sky-400 font-medium underline underline-offset-4 decoration-blue-500/40 hover:decoration-blue-500 dark:hover:text-sky-300 transition-colors";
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
    <div className="my-6 w-full max-w-full overflow-x-auto rounded-lg border border-border bg-card/40">
      <table
        className="m-0 w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2"
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

function CustomPre({ children, className = "", ...props }: any) {
  return (
    <pre
      className={`max-w-full overflow-x-auto rounded-lg ${className}`.trim()}
      {...props}
    >
      {children}
    </pre>
  );
}

function CustomImage({ src, alt, ...props }: any) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt || "Article image"}
      className="my-6 h-auto w-full max-w-full rounded-lg border border-border object-cover"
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
  pre: CustomPre,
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
