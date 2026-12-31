import React from "react";
import Certificate from "@/components/cards/Certificate";
import { getServerLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

const localCertificates = [
  {
    image: {
      url: "/images/hackviser.jpg",
      width: 100,
      height: 100,
    },
    title: "Certified Associate Penetration Tester",
    issuer: "Hackviser",
    href: "https://hackviser.com/verify?id=HV-CAPT-5HQG3C24",
    invert: false,
  },
];

export default async function Certificates() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const certificates = localCertificates;

  return (
    <section
      aria-labelledby="certificates-heading"
      className="flex w-full flex-col gap-3 rounded-lg border bg-card p-5 shadow-sm dark:shadow-none"
    >
      <div className="flex w-full flex-row items-center justify-between">
        <h2
          id="certificates-heading"
          className="text-sm font-medium text-muted"
        >
          {dict.certificates.sectionTitle}
        </h2>
      </div>
      <div className="flex flex-col gap-2">
        {certificates.length > 0 ? (
          certificates.map((certificate, index) => (
            <Certificate
              certificate={certificate}
              key={certificate.title || index}
            />
          ))
        ) : (
          <span className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {dict.certificates.empty}
          </span>
        )}
      </div>
    </section>
  );
}
