"use client";
import React, { useEffect, useMemo, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useLanguage } from "@/components/LanguageProvider";
import type { Dictionary } from "@/lib/i18n/dictionary";

function createFormSchema(v: Dictionary["contact"]["validation"]) {
  return z.object({
    name: z.string().min(2, v.nameMin).max(100, v.nameMax),
    email: z.string().email(v.emailInvalid).max(100, v.emailMax),
    subject: z.string().min(3, v.subjectMin).max(200, v.subjectMax),
    message: z.string().min(10, v.messageMin).max(5000, v.messageMax),
    website: z.string().max(200).optional(),
  });
}

type FormValues = z.infer<ReturnType<typeof createFormSchema>>;

export default function Contact() {
  const { dict } = useLanguage();
  const startedAtRef = useRef<number>(0);

  const formSchema = useMemo(
    () => createFormSchema(dict.contact.validation),
    [dict.contact.validation],
  );

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    const requestPromise = (async () => {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          startedAt: startedAtRef.current,
        }),
      });

      if (!response.ok) {
        let errorMessage = "Failed to send message";
        try {
          const data = await response.json();
          if (typeof data?.error === "string") {
            errorMessage = data.error;
          }
        } catch {
          // ignore non-JSON error
        }
        throw new Error(errorMessage);
      }

      form.reset();
      startedAtRef.current = Date.now();
      return dict.contact.toastSuccess;
    })();

    toast.promise(requestPromise, {
      loading: dict.contact.toastLoading,
      success: dict.contact.toastSuccess,
      error: (err) =>
        err instanceof Error && err.message !== "Failed to send message"
          ? err.message
          : dict.contact.toastError,
    });

    await requestPromise.catch(() => {});
  };

  return (
    <div
      id="contact"
      className="col-span-2 grid w-full grid-cols-1 justify-center gap-3 rounded-lg border bg-card px-5 py-5 drop-shadow-2xl xl:col-span-4 xl:grid-cols-2"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-row items-center gap-2">
          <span className="text-xl font-medium xl:text-3xl">
            {dict.contact.heading}
          </span>
        </div>
        <p className="text-base text-muted xl:text-lg">
          {dict.contact.description}
        </p>
      </div>

      <Form {...form}>
        <form
          onSubmit={(e) => {
            void form.handleSubmit(onSubmit)(e);
          }}
          className="relative flex flex-col gap-4"
        >
          {/* Hidden honeypot field for automated bots */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          >
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...form.register("website")}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder={dict.contact.namePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder={dict.contact.emailPlaceholder}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder={dict.contact.subjectPlaceholder}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea
                    placeholder={dict.contact.messagePlaceholder}
                    className="max-h-[240px] min-h-[120px] resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="w-full md:w-auto"
          >
            {form.formState.isSubmitting
              ? dict.contact.sendingButton
              : dict.contact.sendButton}
          </Button>
        </form>
      </Form>
    </div>
  );
}
