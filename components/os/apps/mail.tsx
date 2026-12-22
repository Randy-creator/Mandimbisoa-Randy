"use client";

import { useState, type FormEvent } from "react";
import { useSite } from "@/components/providers";
import { profile } from "@/lib/content";
import { osCopy } from "@/lib/os-copy";
import { CheckIcon, SendIcon } from "@/components/ui";
import { useOs, type WindowState } from "../os-provider";
import { WindowFrame } from "../window-frame";

type Status = "idle" | "sending" | "sent" | "error";
type Field = "name" | "email" | "subject" | "message";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMPTY = { name: "", email: "", subject: "", message: "", website: "" };

export function MailApp({ win }: { win: WindowState }) {
  const { t, locale } = useSite();
  const os = useOs();
  const copy = osCopy[locale];
  const { form } = t.contact;
  const subject = win.target.kind === "app" ? win.target.subject : undefined;
  const [values, setValues] = useState({ ...EMPTY, subject: subject ?? "" });
  const [lastSubject, setLastSubject] = useState(subject);
  if (subject !== lastSubject) {
    setLastSubject(subject);
    if (subject) setValues((previous) => ({ ...previous, subject }));
  }
  const [status, setStatus] = useState<Status>("idle");
  const [offline, setOffline] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const formId = `${win.id}-form`;

  const update = (key: keyof typeof EMPTY) => (value: string) => setValues((previous) => ({ ...previous, [key]: value }));

  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(values.subject || "Hello")}&body=${encodeURIComponent(
    `${values.message}\n\n— ${values.name} (${values.email})`,
  )}`;

  function validate() {
    const next: Partial<Record<Field, string>> = {};
    (["name", "email", "subject", "message"] as Field[]).forEach((key) => {
      if (!values[key].trim()) next[key] = form.required;
    });
    if (values.email.trim() && !EMAIL_RE.test(values.email.trim())) next.email = form.invalidEmail;
    setErrors(next);
    return !Object.keys(next).length;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || !validate()) return;
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, locale }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      const body = (await res.json().catch(() => null)) as { delivered?: boolean } | null;
      setOffline(body?.delivered === false);
      setStatus("sent");
      os.notify({ title: copy.notifications.sentTitle, body: copy.notifications.sentBody });
    } catch {
      setStatus("error");
    }
  }

  const row = "flex items-center gap-3 border-b border-line px-4 py-2";
  const input = "min-w-0 flex-1 bg-transparent py-0.5 outline-none placeholder:text-muted/70";

  const toolbar =
    status === "sent" ? null : (
      <button
        type="submit"
        form={formId}
        disabled={status === "sending"}
        className="flex h-8 items-center gap-1.5 rounded-full bg-accent px-3.5 text-[13px] font-medium text-white shadow-sm transition hover:brightness-110 active:scale-95 disabled:opacity-60"
      >
        <SendIcon className="size-3.5" />
        {status === "sending" ? form.sending : copy.mail.send}
      </button>
    );

  return (
    <WindowFrame win={win} title={copy.mail.newMessage} toolbar={toolbar}>
      {status === "sent" ? (
        <div className="absolute inset-0 grid place-items-center p-8 text-center">
          <div className="animate-pop">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-white">
              <CheckIcon className="size-7" />
            </span>
            <p className="mt-4 text-lg font-semibold">{copy.mail.sent}</p>
            <p className="mt-1 text-muted">{copy.mail.sentBody}</p>
            {offline ? (
              <a href={mailto} className="mt-3 inline-block text-accent underline underline-offset-4">
                {form.openMail}
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setValues(EMPTY);
                setStatus("idle");
              }}
              className="mt-6 rounded-md border border-line-strong px-3 py-1.5 hover:bg-hover"
            >
              {copy.mail.another}
            </button>
          </div>
        </div>
      ) : (
        <form id={formId} noValidate onSubmit={onSubmit} className="absolute inset-0 flex flex-col text-[13px]">
          <div className={row}>
            <span className="w-12 shrink-0 text-right text-muted">{copy.mail.to}</span>
            <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-accent">
              {profile.firstName} {profile.lastName} &lt;{profile.email}&gt;
            </span>
          </div>
          <div className={`${row} max-sm:flex-wrap`}>
            <span className="w-12 shrink-0 text-right text-muted">{copy.mail.from}</span>
            <input
              value={values.name}
              onChange={(event) => update("name")(event.target.value)}
              placeholder={form.name}
              aria-label={form.name}
              aria-invalid={Boolean(errors.name)}
              autoComplete="name"
              className={`${input} ${errors.name ? "placeholder:text-[#ec4436]" : ""}`}
            />
            <input
              type="email"
              value={values.email}
              onChange={(event) => update("email")(event.target.value)}
              placeholder={form.email}
              aria-label={form.email}
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              className={`${input} ${errors.email ? "text-[#ec4436] placeholder:text-[#ec4436]" : ""}`}
            />
          </div>
          <div className={row}>
            <span className="w-12 shrink-0 text-right text-muted">{form.subject}</span>
            <input
              value={values.subject}
              onChange={(event) => update("subject")(event.target.value)}
              aria-label={form.subject}
              aria-invalid={Boolean(errors.subject)}
              className={`${input} font-semibold`}
            />
          </div>
          <textarea
            value={values.message}
            onChange={(event) => update("message")(event.target.value)}
            placeholder={form.message}
            aria-label={form.message}
            aria-invalid={Boolean(errors.message)}
            className="min-h-0 flex-1 resize-none bg-transparent px-4 py-3 text-[14px] leading-relaxed outline-none placeholder:text-muted/70"
          />
          <input
            aria-hidden
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) => update("website")(event.target.value)}
            className="absolute size-0 opacity-0"
          />
          {Object.keys(errors).length || status === "error" ? (
            <p role="alert" className="border-t border-line bg-[#ec4436]/10 px-4 py-2 text-[12px]">
              {status === "error" ? (
                <>
                  {form.error}{" "}
                  <a href={mailto} className="font-medium text-accent underline underline-offset-2">
                    {form.openMail}
                  </a>
                </>
              ) : (
                (errors.email ?? Object.values(errors)[0])
              )}
            </p>
          ) : null}
        </form>
      )}
    </WindowFrame>
  );
}
