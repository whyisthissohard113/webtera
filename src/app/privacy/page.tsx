import site from "@/lib/site.json";
import type { Metadata } from "next";
import Link from "next/link";

const title = "Privacy Policy";
const description =
  "How Webtera handles contact enquiries and technical information when you visit this website.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    url: "/privacy",
    title: "Privacy Policy | Webtera",
    description,
    siteName: "Webtera",
    images: [site.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Webtera",
    description,
    images: [site.socialImage],
  },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background text-foreground px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <article className="max-w-3xl mx-auto">
        <p className="mb-4 text-sm font-medium text-primary">
          <Link href="/" className="hover:underline">
            Webtera
          </Link>{" "}
          / Privacy
        </p>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-6">
          {title}
        </h1>

        <div
          role="note"
          className="mb-10 rounded-xl border border-amber-500/40 bg-amber-500/10 p-5"
        >
          <p className="text-sm font-bold text-amber-100">
            Draft policy pending legal review
          </p>
          <p className="mt-2 text-sm leading-relaxed text-amber-100">
            This draft describes how the website handles personal information.
            The legal identity of the responsible party, processing grounds
            and retention arrangements are awaiting confirmation before publication.
          </p>
        </div>

        <div className="space-y-8 text-gray-300 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Who operates this site
            </h2>
            <p>
              Webtera is the name used by this software and web development
              site. The site identifies Damian Naidoo and lists Gauteng, South
              Africa, as its business location. The legal name and address of
              the responsible party will be confirmed before publication.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Contact enquiries
            </h2>
            <p>
              To submit the contact form, provide your name, email address and
              message and tick the privacy acknowledgement. The form requires
              all four values. We use your enquiry details to read and respond
              to your message and follow up about it. Please include only the
              information needed for your enquiry.
            </p>
            <p className="mt-3">
              The server checks the acknowledgement before sending your name,
              reply email address and message through Resend to the configured
              enquiry inbox. The acknowledgement is used for the submission
              check. The email sent to the inbox does not include it. If you
              contact us directly by email, we receive your email address and
              whatever details you include in that email.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Grounds for processing
            </h2>
            <p>
              The purposes are to handle enquiries and to deliver and protect
              the website. The applicable processing grounds under South
              Africa&apos;s Protection of Personal Information Act (POPIA) for
              these activities are pending legal review. The contact form
              checkbox acknowledges this policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Hosting and technical information
            </h2>
            <p>
              Vercel hosts this website and handles web requests. Its
              infrastructure can process technical information such as IP
              addresses, requested URLs and browser information to deliver the
              site, diagnose errors and protect the service. Vercel&apos;s{" "}
              <a
                href="https://vercel.com/legal/privacy-notice"
                className="text-primary underline"
              >
                privacy notice
              </a>{" "}
              describes its general practices.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Email delivery and retention
            </h2>
            <p>
              Resend handles delivery of contact form emails. The configured
              enquiry inbox and its email provider receive the delivered
              messages. The website does not save submissions in a separate
              contact database. Copies and delivery records may be held by the
              mail providers. Retention and deletion arrangements for
              enquiries, delivery records, backups and hosting logs are
              pending review.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Third-party content
            </h2>
            <p>
              When the post feed is enabled, the site requests public articles
              from DEV Community on the server. The site&apos;s image service may
              fetch post cover images from DEV Community or Cloudinary to serve
              them through this site. Clicking a post or another external link
              opens a site that handles your visit under its own privacy practices.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Cookies and browser storage
            </h2>
            <p>
              The website application does not set advertising or analytics
              cookies or use browser storage to track visitors. Your browser
              may cache site assets. Cookies or similar mechanisms used by
              the hosting and security infrastructure depend on its settings.
              Those settings are pending review.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              International processing
            </h2>
            <p>
              Resend states that it stores message content and delivery logs
              in the United States. Hosting and mailbox services can also
              involve processing outside South Africa. The locations and POPIA
              transfer safeguards applicable to this website are pending legal
              review. See{" "}
              <a
                href="https://resend.com/security/gdpr"
                className="text-primary underline"
              >
                Resend&apos;s data location information
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Information security
            </h2>
            <p>
              The public site and its connection to Resend use HTTPS. The
              contact endpoint limits request size, validates the submitted
              fields and escapes text before placing it in an HTML email.
              Please avoid sending passwords, financial details or other
              sensitive information through the form.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Your rights and privacy contact
            </h2>
            <p>
              Under POPIA, you may ask whether we hold personal information
              about you and request access to it. You may request correction or
              deletion, or object to processing where the law permits. Where
              processing relies on your consent, you may withdraw it for future
              processing.
            </p>
            <p className="mt-3">
              For privacy questions or rights requests, use the{" "}
              <Link href="/#contact" className="text-primary underline">
                contact form
              </Link>{" "}
              or email{" "}
              <a
                href="mailto:hello@webtera.co.za"
                className="text-primary underline"
              >
                hello@webtera.co.za
              </a>
              . You can also lodge a POPIA complaint with South Africa&apos;s{" "}
              <a
                href="https://inforegulator.org.za/complaints/"
                className="text-primary underline"
              >
                Information Regulator
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">Policy updates</h2>
            <p>
              This draft was updated on 16 December 2026. The approved policy
              and later revisions will appear at this address with their
              effective date.
            </p>
          </section>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <Link
            href="/"
            className="inline-flex items-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            Back to home
          </Link>
        </div>
      </article>
    </main>
  );
}
