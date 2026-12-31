import React from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { sanitizeUrl } from "@/lib/utils";

const BLOCKED_MDX_PROPS = new Set([
  "dangerouslysetinnerhtml",
  "srcdoc",
  "formaction",
  "xlinkhref",
  "style",
  "__proto__",
  "constructor",
  "prototype",
]);

function filterSafeProps(props: Record<string, unknown>) {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    const lower = key.toLowerCase();
    if (BLOCKED_MDX_PROPS.has(lower) || lower.startsWith("on")) {
      continue;
    }
    safe[key] = value;
  }
  return safe;
}

function Video({ src, caption, poster, children, ...props }: any) {
  const safeSrc = sanitizeUrl(src, { allowRelative: true });
  const safePoster = poster ? sanitizeUrl(poster, { allowRelative: true }) : undefined;
  const safeProps = filterSafeProps(props);

  return (
    <div className="my-6 w-full">
      <video
        src={safeSrc}
        controls
        playsInline
        preload="metadata"
        poster={safePoster !== "#" ? safePoster : undefined}
        className="w-full rounded-md border border-border bg-black/60"
        {...safeProps}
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
  const safeHref = sanitizeUrl(href, { allowRelative: true, allowMailto: true });
  const safeProps = filterSafeProps(props);
  const isInternal =
    (safeHref.startsWith("/") && !safeHref.startsWith("//")) ||
    safeHref.startsWith("#");
  const linkClasses =
    "break-words rounded-sm text-blue-500 dark:text-sky-400 font-medium underline underline-offset-4 decoration-blue-500/40 hover:decoration-blue-500 dark:hover:text-sky-300 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";
  if (isInternal) {
    return (
      <a href={safeHref} className={linkClasses} {...safeProps}>
        {children}
      </a>
    );
  }
  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClasses}
      {...safeProps}
    >
      {children}
    </a>
  );
}

function CustomTable({ children, ...props }: any) {
  const safeProps = filterSafeProps(props);
  return (
    <div className="my-6 w-full max-w-full overflow-x-auto rounded-md border border-border bg-card/40">
      <table
        className="m-0 w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2"
        {...safeProps}
      >
        {children}
      </table>
    </div>
  );
}

function CustomPre({ children, className = "", ...props }: any) {
  const safeProps = filterSafeProps(props);
  return (
    <pre
      className={`max-w-full overflow-x-auto rounded-md ${className}`.trim()}
      {...safeProps}
    >
      {children}
    </pre>
  );
}

function CustomImage({ src, alt, ...props }: any) {
  const safeSrc = sanitizeUrl(src, { allowRelative: true });
  const safeProps = filterSafeProps(props);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={safeSrc}
      alt={alt || "Article image"}
      className="my-6 h-auto w-full max-w-full rounded-md border border-border object-cover"
      loading="lazy"
      {...safeProps}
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
        blockJS: true,
        blockDangerousJS: true,
        mdxOptions: {
          remarkPlugins: [remarkGfm],
        },
      }}
      components={components}
    />
  );
}
