import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-3 rounded-lg border bg-card px-5 py-14 drop-shadow-2xl">
      <h1 className="text-5xl font-extrabold tracking-tight text-foreground">404</h1>
      <h2 className="text-2xl font-semibold">Page Not Found</h2>
      <span className="text-muted">The page you are looking for does not exist.</span>
      <Button variant="outline" asChild className="mt-2">
        <Link href="/">Back To Home</Link>
      </Button>
    </div>
  );
}
