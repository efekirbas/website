import { ImageResponse } from "next/og";
import OpenGraphImage from "@/components/og-image";
import {
  sharedDescription,
  sharedImage,
  sharedPersonName,
} from "@/app/shared-metadata";
import { getFont } from "@/lib/utils";

export const runtime = "edge";
export const alt = "Efe Kırbaş @efek — Vulnerability Researcher";
export const size = {
  width: sharedImage.width,
  height: sharedImage.height,
};
export const contentType = sharedImage.type;

export default async function Image() {
  return new ImageResponse(
    (
      <OpenGraphImage
        title={sharedPersonName}
        description={sharedDescription}
        url=""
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
