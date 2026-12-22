import { NextResponse } from "next/server";
import { createTransport } from "nodemailer";
import { autoReplyMail, mailConfig, notificationMail, type ContactMessage, type OutgoingMail } from "@/lib/mail";

type Payload = Partial<Record<"name" | "email" | "subject" | "message" | "website" | "locale", unknown>>;

type Provider = { name: string; send: (mail: OutgoingMail) => Promise<void> };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MAX_NAME = 120;
const MAX_SUBJECT = 200;
const MAX_MESSAGE = 5000;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function headerSafe(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function gmailProvider(): Provider | null {
  const { user, password } = mailConfig.gmail;
  if (!user || !password) return null;

  const transport = createTransport({
    service: "gmail",
    auth: { user, pass: password },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });

  return {
    name: "gmail",
    send: async (mail) => {
      await transport.sendMail({
        from: `${mailConfig.senderName} <${user}>`,
        to: mail.to,
        replyTo: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      });
    },
  };
}

function resendProvider(): Provider | null {
  const { apiKey, from } = mailConfig.resend;
  if (!apiKey) return null;

  return {
    name: "resend",
    send: async (mail) => {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: mail.to,
          reply_to: mail.replyTo,
          subject: mail.subject,
          text: mail.text,
          html: mail.html,
        }),
      });
      if (!res.ok) throw new Error(`resend ${res.status}: ${await res.text()}`);
    },
  };
}

async function deliver(providers: Provider[], mail: OutgoingMail) {
  const failures: string[] = [];
  for (const provider of providers) {
    try {
      await provider.send(mail);
      return { ok: true as const, provider };
    } catch (error) {
      console.error(`[contact] ${provider.name} send failed`, error);
      failures.push(`${provider.name}:${failureCode(error)}`);
    }
  }
  return { ok: false as const, failures };
}

export async function POST(request: Request) {
  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  if (clean(body.website, 200)) {
    return NextResponse.json({ ok: true, delivered: true });
  }

  const input: ContactMessage = {
    name: headerSafe(clean(body.name, MAX_NAME)),
    email: clean(body.email, 320),
    subject: headerSafe(clean(body.subject, MAX_SUBJECT)),
    message: clean(body.message, MAX_MESSAGE),
    locale: body.locale === "en" ? "en" : "fr",
  };

  if (!input.name || !input.subject || !input.message) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (!EMAIL_RE.test(input.email)) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }

  const providers = [gmailProvider(), resendProvider()].filter((provider) => provider !== null);

  if (!providers.length) {
    console.info("[contact] submission (no mail provider configured)", {
      name: input.name,
      email: input.email,
      subject: input.subject,
      length: input.message.length,
    });
    return NextResponse.json({ ok: true, delivered: false });
  }

  const result = await deliver(providers, notificationMail(input));
  if (!result.ok) {
    return NextResponse.json({ error: "provider_error", failures: result.failures }, { status: 502 });
  }

  if (mailConfig.autoReply) {
    await result.provider.send(autoReplyMail(input)).catch((error) => {
      console.error("[contact] auto-reply failed", error);
    });
  }

  return NextResponse.json({ ok: true, delivered: true });
}

function failureCode(error: unknown) {
  if (error && typeof error === "object" && "code" in error) {
    const code = String((error as { code?: unknown }).code ?? "");
    if (code) return code.slice(0, 40);
  }
  if (error instanceof Error) return error.name.slice(0, 40);
  return "unknown";
}
