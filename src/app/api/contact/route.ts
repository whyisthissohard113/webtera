import { contactEmailPattern, contactLimits } from "@/lib/contactFields";
import { readJsonBody } from "@/lib/readJsonBody";
import { NextResponse } from "next/server";

const MAX_BODY_BYTES = 32 * 1024;
const htmlEntities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

function deliveryError() {
  return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
}

export async function POST(request: Request) {
  const body = await readJsonBody(request, MAX_BODY_BYTES);
  if (!body.ok) {
    const error = body.status === 413 ? "Request is too large" : "Invalid contact details";
    return NextResponse.json({ error }, { status: body.status });
  }

  const { name, email, message, privacy } = body.value;
  if (
    typeof name !== "string" || !name.trim() || name.length > contactLimits.name ||
    /[\r\n]/.test(name) ||
    typeof email !== "string" || email.length > contactLimits.email ||
    !contactEmailPattern.test(email.trim()) || email.trim().split("@")[0].length > 64 ||
    typeof message !== "string" || !message.trim() || message.length > contactLimits.message ||
    privacy !== true
  ) {
    return NextResponse.json({ error: "Invalid contact details" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact email service configuration is missing.");
    return deliveryError();
  }

  const senderName = name.trim();
  const replyTo = email.trim();
  const from = process.env.EMAIL_FROM || "onboarding@resend.dev";
  const to = process.env.CONTACT_EMAIL || process.env.EMAIL_TO || "delivered@resend.dev";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: replyTo,
        subject: `New Contact from ${senderName}`,
        text: `Name: ${senderName}\nEmail: ${replyTo}\n\nMessage:\n${message}`,
        html: `
          <h3>New Contact Message</h3>
          <p><strong>Name:</strong> ${escapeHtml(senderName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(replyTo)}</p>
          <p><strong>Message:</strong></p>
          <p>${escapeHtml(message).replace(/\r\n|\r|\n/g, "<br>")}</p>
        `,
      }),
    });

    void response.body?.cancel().catch(() => {});
    if (!response.ok) {
      console.error("Contact email provider returned an error.", response.status);
      return deliveryError();
    }

    return NextResponse.json({ success: true });
  } catch {
    console.error("Contact email provider request failed.");
    return deliveryError();
  }
}
