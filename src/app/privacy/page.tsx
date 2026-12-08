import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How Webtera handles personal information submitted through the contact form and technical data processed by hosting infrastructure.",
  alternates: {
    canonical: "/privacy",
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
          Privacy Notice
        </h1>

        <div
          role="note"
          className="mb-10 rounded-xl border border-amber-500/40 bg-amber-500/10 p-5"
        >
          <p className="text-sm font-bold text-amber-100">
            Draft notice pending legal review
          </p>
          <p className="mt-2 text-sm leading-relaxed text-amber-100">
            This notice is a working draft based on the current website
            behaviour. It has not been reviewed by a legal adviser and must be
            reviewed before publication or reliance. It does not claim
            compliance with any law.
          </p>
        </div>

        <div className="space-y-8 text-gray-300 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-white mb-2">Who we are</h2>
            <p>
              Webtera is a software and web development business operated by
              Damian Naidoo, based in Gauteng, South Africa. You can reach us
              through the contact form on this site or by email at{" "}
              <a
                href="mailto:hello@webtera.co.za"
                className="text-primary hover:underline"
              >
                hello@webtera.co.za
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Information we collect
            </h2>
            <p>
              When you use the contact form, we collect your name, email
              address, message and your acknowledgement of this notice (the
              privacy checkbox). We use these details only to respond to your
              enquiry and for reasonable follow-up. We do not use them for
              marketing or sell them to anyone.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Service providers
            </h2>
            <p>
              We use Resend to deliver contact-form email, Vercel to host and
              run the site, and the business owner&apos;s email provider to
              receive and manage enquiries. These providers process data only
              as needed to deliver and secure the service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Cookies, analytics and storage
            </h2>
            <p>
              This site sets no advertising or analytics cookies, runs no
              third-party analytics and uses no browser local storage or similar
              storage for tracking. Hosting infrastructure may use strictly
              necessary technical data or cookies for delivery, security and
              abuse prevention. This notice does not claim that no cookies exist
              at all.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Hosting and technical data
            </h2>
            <p>
              Our hosting infrastructure may process limited request metadata,
              such as IP address and browser user agent, to deliver the site,
              protect it from abuse and maintain security.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">
              Third-party content
            </h2>
            <p>
              Blog posts are fetched from DEV Community on the server. Blog
              cover images may be loaded from DEV Community or Cloudinary. Those
              services may receive standard request information when your
              browser loads an image.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">Retention</h2>
            <p>
              Enquiries are kept only as long as needed to respond and for
              reasonable follow-up, then deleted. The exact retention period
              requires owner confirmation.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">Your rights</h2>
            <p>
              Under South Africa&apos;s Protection of Personal Information Act
              (POPIA), you may request access to the personal information we
              hold about you, ask us to correct or delete it, or object to its
              processing. You may also complain to the Information Regulator. To
              exercise these rights, use the contact form or email{" "}
              <a
                href="mailto:hello@webtera.co.za"
                className="text-primary hover:underline"
              >
                hello@webtera.co.za
              </a>
              . We will respond to reasonable requests, subject to any legal
              obligations that apply.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-2">Changes</h2>
            <p>
              This draft was last updated on 7 December 2026. A final notice
              should record the review date and any changes in practice.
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
