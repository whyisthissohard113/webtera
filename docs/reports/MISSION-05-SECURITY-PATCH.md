# Mission 05 — Security patching and build stability

Scope covers WT-06, WT-07 and the build issues in WT-02. Work started on a clean `optimization/webtera-performance` checkout at `92682ff`. Framework and API changes are listed separately below. All tests are local or use mocked delivery. This mission has no production deployment.

## 05A — Framework and dependency changes

Next.js 16.x is Active LTS. GHSA-2464-fhr4-w9xw first received a 16.x fix in 16.4.1 and identifies Sharp 0.35.5 as the minimum fixed version. The maintainer's latest stable release and the npm registry both listed **16.5.0**. Its npm metadata requests Sharp **^0.35.6**. The user approved pinning Next.js and `eslint-config-next` to 16.5.0, removing the unused conflicting Lottie package, restoring dependencies and synchronising both lockfiles. [Advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw) · [Support policy](https://nextjs.org/support-policy) · [Release](https://github.com/vercel/next.js/releases/tag/v16.5.0) · [Registry metadata](https://registry.npmjs.org/next/latest)

Public Vercel evidence was limited to a successful HTTPS HEAD response with a Vercel request header and no framework version header. Public GitHub deployment metadata returned 403. The deployed Next.js and Sharp versions, glibc image runtime, Vercel installer, and production lockfile remain unverified. npm is the confirmed local installer. Both tracked lockfiles were retained and updated with approval so the patch does not depend on assuming Vercel's choice.

`@dotlottie/react-player` 1.6.19 declares React peer support through 18, while Webtera uses React 19.2.0. No application or tracker imports referenced it. The other Lottie package and unrelated dependencies remain. The targeted change covers `package.json`, `package-lock.json` and `yarn.lock`. npm resolved Next.js and ESLint config 16.5.0 and Sharp 0.35.6 in both lockfiles.

`next.config.ts`, `src/lib/devToCover.ts` and `src/app/page.tsx` disable SVG optimisation and remote redirects, allow only standard HTTPS image URLs under `media2.dev.to/dynamic/image/` and the documented legacy `res.cloudinary.com/practicaldev/image/fetch/`, and omit unsupported covers without omitting their posts. Ten locally checked URL cases passed against the validator and the Next.js remote pattern matcher. A public DEV sample returned the current path with no query, and three cover HEAD requests returned WebP with HTTP 200 and redirects disabled. The site's own DEV covers could not be confirmed from production evidence. [DEV cover example](https://dev.to/cdvillard/bringing-dev-to-to-your-blog-27nb) · [Next.js image config](https://nextjs.org/docs/app/api-reference/components/image)

The network-enabled build with image restrictions and pre-upgrade Next.js completed in **62.689 s** before the dependency restore.
