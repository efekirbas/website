import React from "react";
import Certificate from "@/components/cards/Certificate";

const localCertificates = [
  {
    image: {
      url: "/images/sibervatan.png",
      width: 100,
      height: 100,
    },
    title: "Türkiye Siber Vatan Programı 2026 Dönemi",
    issuer: "Siber Vatan",
    href: "https://drdogrulama.sanayi.gov.tr/tr/verify/68846706145802/",
    invert: false,
  },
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
  const certificates = localCertificates;

  return (
    <div className="flex w-full flex-col gap-3 rounded-lg border bg-card px-5 py-5 drop-shadow-2xl">
      <div className="flex w-full flex-row items-center justify-between">
        <span className="text-muted">Certificates</span>
      </div>
      <div className="flex flex-col gap-3">
        {certificates.length > 0 ? (
          certificates.map((certificate, index) => (
            <Certificate certificate={certificate} key={index} />
          ))
        ) : (
          <span className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            There is nothing to see.
          </span>
        )}
      </div>
    </div>
  );
}
