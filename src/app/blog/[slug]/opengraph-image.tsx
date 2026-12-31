import { ImageResponse } from "next/og";
import OpenGraphImage from "@/components/og-image";
import { sharedImage } from "@/app/shared-metadata";
import { getPostSeo } from "@/lib/contentful";
import { getFont } from "@/lib/utils";

export const runtime = "edge";
export const alt = "Blog";
export const size = {
  width: sharedImage.width,
  height: sharedImage.height,
};
export const contentType = sharedImage.type;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const safeSlug = /^[a-zA-Z0-9_-]{1,120}$/.test(slug) ? slug : "";
  const seoData = safeSlug ? (await getPostSeo(safeSlug)) ?? {} : {};
  const { title, description, imageTitle, imageDescription } =
    seoData?.seo ?? {};

  return new ImageResponse(
    (
      <OpenGraphImage
        title={imageTitle || title}
        description={imageDescription || description}
        url="blog"
      />
    ),
    {
      ...size,
      fonts: [
        {
          name: "Geist",
          data: await getFont(),
          style: "normal",
          weight: 500,
        },
      ],
    },
  );
}
