import { profile, type Locale } from "@/lib/content";

export type ContactMessage = {
  name: string;
  email: string;
  subject: string;
  message: string;
  locale: Locale;
};

export type OutgoingMail = {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
};

function list(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const gmailUser = process.env.GMAIL_USER?.trim();

export const mailConfig = {
  recipients: list(process.env.CONTACT_TO_EMAIL).length
    ? list(process.env.CONTACT_TO_EMAIL)
    : [gmailUser || profile.email],
  senderName: process.env.CONTACT_SENDER_NAME?.trim() || `${profile.firstName} ${profile.lastName}`,
  subjectPrefix: process.env.CONTACT_SUBJECT_PREFIX?.trim() ?? "[Portfolio]",
  autoReply: process.env.CONTACT_AUTO_REPLY === "true",
  gmail: { user: gmailUser, password: process.env.GMAIL_APP_PW?.replace(/\s+/g, "") },
  resend: {
    apiKey: process.env.RESEND_API_KEY?.trim(),
    from: process.env.CONTACT_FROM_EMAIL?.trim() || "Portfolio <onboarding@resend.dev>",
  },
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f1eee7;font-family:Arial,Helvetica,sans-serif;color:#15130f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf9;border-radius:20px;overflow:hidden">
<tr><td style="background:#1d4636;color:#eef2ea;padding:24px 28px;font-size:13px;letter-spacing:2px;text-transform:uppercase">${escapeHtml(title)}</td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

const paragraphs = (text: string) => escapeHtml(text).replace(/\n/g, "<br>");

export function notificationMail(input: ContactMessage): OutgoingMail {
  const subject = `${mailConfig.subjectPrefix} ${input.subject}`.trim();
  const text = `${input.name} <${input.email}>\n${input.subject}\n\n${input.message}`;
  const html = layout(
    "Nouveau message · portfolio",
    `<p style="margin:0 0 4px;font-size:20px;font-weight:bold">${escapeHtml(input.subject)}</p>
<p style="margin:0 0 20px;color:#615c52">${escapeHtml(input.name)} · <a href="mailto:${escapeHtml(input.email)}" style="color:#cf4318">${escapeHtml(input.email)}</a></p>
<p style="margin:0 0 24px">${paragraphs(input.message)}</p>
<a href="mailto:${escapeHtml(input.email)}?subject=${encodeURIComponent(`Re: ${input.subject}`)}" style="display:inline-block;background:#cf4318;color:#fff8f3;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">Répondre</a>`,
  );

  return { to: mailConfig.recipients, replyTo: input.email, subject, text, html };
}

const autoReplyCopy: Record<Locale, { subject: string; greeting: (name: string) => string; body: string; signature: string }> = {
  fr: {
    subject: "Votre message a bien été reçu",
    greeting: (name) => `Bonjour ${name},`,
    body: "Merci pour votre message ! Je l’ai bien reçu et je vous réponds rapidement, en général sous 48 heures.",
    signature: "À très vite,",
  },
  en: {
    subject: "Your message has been received",
    greeting: (name) => `Hi ${name},`,
    body: "Thanks for reaching out! Your message reached me and I usually reply within 48 hours.",
    signature: "Talk soon,",
  },
};

export function autoReplyMail(input: ContactMessage): OutgoingMail {
  const copy = autoReplyCopy[input.locale];
  const sender = mailConfig.senderName;
  const text = `${copy.greeting(input.name)}\n\n${copy.body}\n\n« ${input.subject} »\n\n${copy.signature}\n${sender}`;
  const html = layout(
    sender,
    `<p style="margin:0 0 16px">${escapeHtml(copy.greeting(input.name))}</p>
<p style="margin:0 0 16px">${escapeHtml(copy.body)}</p>
<p style="margin:0 0 24px;padding-left:14px;border-left:3px solid #cf4318;color:#615c52">${escapeHtml(input.subject)}</p>
<p style="margin:0">${escapeHtml(copy.signature)}<br><strong>${escapeHtml(sender)}</strong></p>`,
  );

  return { to: [input.email], subject: copy.subject, text, html };
}
