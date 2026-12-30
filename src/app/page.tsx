import React from "react";
import Certificates from "@/components/sections/Certificates";
import Education from "@/components/sections/Education";
import Experiences from "@/components/sections/Experiences";
import Head from "@/components/sections/Head";
import SocialMedia from "@/components/sections/SocialMedia";
import Cves from "@/components/sections/Cves";
import Faq from "@/components/sections/Faq";
import Skills from "@/components/sections/Skills";
import Repositories from "@/components/sections/Repositories";
import RecentlyWatchedAnimes from "@/components/sections/RecentlyWatchedAnimes";
import BlogPosts from "@/components/sections/BlogPosts";
import Contact from "@/components/sections/Contact";
import { getHomePageJsonLd, serializeJsonLd } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export default function Page() {
  const homeJsonLd = getHomePageJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd) }}
      />
      <div className="relative w-full rounded-lg border bg-card px-5 py-10 drop-shadow-2xl">
        <Head />
      </div>
      <div className="grid w-full grid-cols-1">
        <Cves />
      </div>
      <div className="grid w-full grid-cols-1">
        <BlogPosts />
      </div>
      <div className="grid w-full grid-cols-1">
        <Skills />
      </div>
      <div className="grid w-full grid-cols-1 gap-x-5 gap-y-5 xl:grid-cols-2 xl:gap-y-10">
        <Repositories />
        <SocialMedia />
      </div>
      <div className="grid w-full grid-cols-1 gap-x-5 gap-y-5 xl:grid-cols-2 xl:gap-y-10">
        <Experiences />
        <Education />
      </div>
      <div className="grid w-full grid-cols-1">
        <Certificates />
      </div>
      <div className="grid w-full grid-cols-1">
        <RecentlyWatchedAnimes />
      </div>
      <div className="grid w-full grid-cols-1">
        <Faq />
      </div>
      <div className="grid w-full grid-cols-1">
        <Contact />
      </div>
    </>
  );
}
