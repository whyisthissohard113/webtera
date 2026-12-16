# Mission 12D.2 — Privacy policy for legal review

16 December 2026 · Webtera · Optimisation branch

The owner approved preparation of the draft. Publication as the approved privacy policy is pending. The copy below reflects the first-party `/privacy` route. The draft remains available to people reading the contact acknowledgement and is labelled pending legal review. Keep page-level `noindex, follow` and sitemap exclusion until publication is approved. Robots rules allow crawlers to reach the page and read its `noindex` directive.

## Proposed policy

**Privacy Policy**

> **Draft policy pending legal review**
>
> This draft describes how the website handles personal information. The legal identity of the responsible party, processing grounds and retention arrangements are awaiting confirmation before publication.

### Who operates this site

Webtera is the name used by this software and web development site. The site identifies Damian Naidoo and lists Gauteng, South Africa, as its business location. The legal name and address of the responsible party will be confirmed before publication.

### Contact enquiries

To submit the contact form, provide your name, email address and message and tick the privacy acknowledgement. The form requires all four values. We use your enquiry details to read and respond to your message and follow up about it. Please include only the information needed for your enquiry.

The server checks the acknowledgement before sending your name, reply email address and message through Resend to the configured enquiry inbox. The acknowledgement is used for the submission check. The email sent to the inbox does not include it. If you contact us directly by email, we receive your email address and whatever details you include in that email.

### Grounds for processing

The purposes are to handle enquiries and to deliver and protect the website. The applicable processing grounds under South Africa's Protection of Personal Information Act (POPIA) for these activities are pending legal review. The contact form checkbox acknowledges this policy.

### Hosting and technical information

Vercel hosts this website and handles web requests. Its infrastructure can process technical information such as IP addresses, requested URLs and browser information to deliver the site, diagnose errors and protect the service. Vercel's [privacy notice](https://vercel.com/legal/privacy-notice) describes its general practices.

### Email delivery and retention

Resend handles delivery of contact form emails. The configured enquiry inbox and its email provider receive the delivered messages. The website does not save submissions in a separate contact database. Copies and delivery records may be held by the mail providers. Retention and deletion arrangements for enquiries, delivery records, backups and hosting logs are pending review.

### Third-party content

When the post feed is enabled, the site requests public articles from DEV Community on the server. The site's image service may fetch post cover images from DEV Community or Cloudinary to serve them through this site. Clicking a post or another external link opens a site that handles your visit under its own privacy practices.

### Cookies and browser storage

The website application does not set advertising or analytics cookies or use browser storage to track visitors. Your browser may cache site assets. Cookies or similar mechanisms used by the hosting and security infrastructure depend on its settings. Those settings are pending review.

### International processing

Resend states that it stores message content and delivery logs in the United States. Hosting and mailbox services can also involve processing outside South Africa. The locations and POPIA transfer safeguards applicable to this website are pending legal review. See [Resend's data location information](https://resend.com/security/gdpr).

### Information security

The public site and its connection to Resend use HTTPS. The contact endpoint limits request size, validates the submitted fields and escapes text before placing it in an HTML email. Please avoid sending passwords, financial details or other sensitive information through the form.

### Your rights and privacy contact

Under POPIA, you may ask whether we hold personal information about you and request access to it. You may request correction or deletion, or object to processing where the law permits. Where processing relies on your consent, you may withdraw it for future processing.

For privacy questions or rights requests, use the [contact form](https://webtera.vercel.app/#contact) or email [hello@webtera.co.za](mailto:hello@webtera.co.za). You can also lodge a POPIA complaint with South Africa's [Information Regulator](https://inforegulator.org.za/complaints/).

### Policy updates

This draft was updated on 16 December 2026. The approved policy and later revisions will appear at this address with their effective date.

## Verified processing and evidence limits

| Activity | Evidence | Review limit |
|---|---|---|
| Form fields and acknowledgement | `src/components/Contact.tsx`, `src/lib/contactFields.ts`, `src/app/api/contact/route.ts` and `src/lib/readJsonBody.ts`. The browser POSTs name, email, message and Boolean acknowledgement to the first-party endpoint. A missing or false acknowledgement produces HTTP 400. Name/email/message limits are 120/254/5,000 characters and the request limit is 32 KiB. | The check is transient in this route and the field is excluded from provider email. Counsel should review the existing “agree” wording and whether acknowledgement needs a record. |
| Delivery and storage | The server sends name, reply address and message in email text and HTML via the Resend API, with configured recipient and sender. The server route uses no separate enquiry database, session store, contact attachment upload or mailing-list integration. | Verify the actual mailbox operator, authorised recipients, forwarding and backup handling, Resend plan and retention before release. The code has development-mode-style sender and recipient fallbacks, so verify the actual production configuration privately. |
| Technical safeguards | The contact endpoint validates types, length and email syntax, caps bytes, escapes user text for HTML email, uses HTTPS with a timeout, rejects provider redirects and returns generic provider failures. Server error logging in the inspected route uses generic strings and may include the provider status code. | Confirm mailbox and vendor access controls, incident response, log access and abuse controls. |
| Hosting and technical information | The public origin is a Vercel site. The Next.js application has no separate app database or account/session feature. Vercel documents request logs and plan-specific retention. | Actual regions, logs, log drains, retention, runtime, firewall settings and optional telemetry are deployment-specific. [Vercel log documentation](https://vercel.com/docs/logs/runtime). |
| DEV Community and cover images | `src/app/page.tsx` fetches public articles on the server for the configured username and does not pass visitors' IPs or contact data in that API call. `src/components/PostCard.tsx` uses Next.js image optimisation. `src/lib/devToCover.ts` and `next.config.ts` limit upstream covers to approved DEV/Cloudinary paths. External article and social links open third-party sites when followed. | Verify real feed and image routing in authorised preview. |
| Browser storage, analytics and fonts | Source audit found no app-written cookies, local/session/IndexedDB persistence or analytics loader. The two Geist fonts are built with `next/font` and served as first-party assets. | Vercel-injected controls, external integrations and infrastructure cookies require an authorised runtime check. |
| Abuse prevention attribution | The footer has a link crediting React Turnstile. The dependency graph, source and contact handler contain no active Turnstile integration. | Verify platform-side protection and review the stale footer credit during release QA. |
| International data processing | Resend says that its stored message content and delivery logs are in the US. Its sending region is separate from storage. | Public vendor information does not establish this project's contractual terms, full list of recipients, mail or Vercel processing locations, or sufficiency under POPIA section 72. [Resend data location and retention](https://resend.com/security/gdpr). |

## Owner and legal review checklist

- [ ] Confirm the exact responsible party and entity type, required legal/postal address, and whether Damian Naidoo acts in an individual or business capacity. Confirm who handles privacy requests and that the existing public address is monitored. Supply only identifiers legally needed for publication.
- [ ] Map purposes and applicable section 11 grounds for enquiry handling, follow-up, infrastructure security and rights requests. Review collection disclosure under section 18, required versus optional fields, consequences of withholding them, and scope of any record of acknowledgement. Confirm the checkbox wording separately from any reliance on consent.
- [ ] Confirm mailbox provider and recipients, intended follow-up and any forwarding, access, backup and deletion procedures. Approve retention criteria and schedules for the inbox, Resend records, Vercel logs, backups and any legal holds. Confirm recovery and permanent deletion limitations. Set durations from the actual arrangements.
- [ ] Confirm the applicable Vercel, Resend and mailbox terms, operator roles, written agreements and sub-processors where required. Verify entity and plan, runtime and routing regions, US storage, other countries, and the section 72 basis and safeguards for each applicable transfer. Review POPIA sections 19–22 for safeguards, operator obligations and security-compromise procedures.
- [ ] Verify production cookies, analytics, firewall challenges, logs and log drains, plus who can access any resulting information. Compare production headers, browser storage and network requests in a clean profile. Confirm whether any separate marketing, enquiry-management or processing workflow needs disclosure.
- [ ] Validate the POPIA access, correction, deletion, objection and consent withdrawal process where applicable. Confirm verification of identity, response handling, any required Information Officer details, complaint instructions, and whether separate PAIA materials are needed. [POPIA text](https://www.gov.za/documents/protection-personal-information-act). [Information Regulator complaints](https://inforegulator.org.za/complaints/).
- [ ] Record approval, policy version and effective date. Obtain separate publication approval. Then remove the visible draft marker and decide when to remove `noindex` and the sitemap exclusion together. Confirm the contact and footer links, crawler output and approved wording before release.
