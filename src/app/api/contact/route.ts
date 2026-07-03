import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, message } = body;

    // Send Email via SMTP
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
      console.log('Email sending skipped (no credentials). Data:', { name, email, message });
      return NextResponse.json({ success: true });
    }

    if (!process.env.SMTP_PASS) {
      console.error('SMTP_PASS is missing in environment variables');
      return NextResponse.json(
        { error: 'Email service not properly configured' },
        { status: 500 }
      );
    }

    const smtpPort = Number(process.env.SMTP_PORT) || 587;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST.trim(),
      port: smtpPort,
      secure: false,
      auth: {
        user: process.env.SMTP_USER.trim(),
        pass: process.env.SMTP_PASS.trim(),
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || `Stackbyte Contact <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_EMAIL || process.env.SMTP_TO || process.env.SMTP_USER,
      replyTo: email,
      subject: `New Contact from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <h3>New Contact Message</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Contact error:', error);
    const err = error as { code?: string; message?: string };

    // Provide more specific error messages
    if (err.code === 'EAUTH') {
      return NextResponse.json(
        {
          error: 'Email authentication failed. Please check your SMTP credentials in environment variables.',
          details: 'Invalid SMTP username or password'
        },
        { status: 500 }
      );
    }

    if (err.code === 'ECONNECTION' || err.code === 'ETIMEDOUT') {
      return NextResponse.json(
        {
          error: 'Could not connect to email server. Please check your SMTP host and port settings.',
          details: err.message
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error: 'Failed to send email. Please try again later.',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
      },
      { status: 500 }
    );
  }
}

