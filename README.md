# 🚀 Webtera Website

> Modern, performant portfolio website built with Next.js, React, and GSAP. Featuring smooth animations and a beautiful gradient-based design.

[![Next.js](https://img.shields.io/badge/Next.js-16.0.4-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.0-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

## ✨ Features

- 🎨 **Modern UI/UX** - Beautiful gradient-based design with smooth animations
- 🎭 **GSAP Animations** - Advanced 3D animations and scroll-triggered effects
- 📱 **Fully Responsive** - Optimized for all devices (mobile, tablet, desktop)
- ⚡ **Performance Optimized** - Built with Next.js 16 for optimal speed
- 📧 **Contact Form** - Validated contact form with server-side Resend delivery
- 🔒 **First-party Privacy Policy** - Draft pending legal review at `/privacy`
- 🌐 **SEO Optimized** - Complete SEO setup with sitemap generation
- 🎨 **Custom Scrollbar** - Beautiful gradient scrollbars throughout

## 🛠️ Tech Stack

### Core

- **[Next.js 16](https://nextjs.org/)** - React framework for production
- **[React 19](https://react.dev/)** - UI library
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS 4](https://tailwindcss.com/)** - Utility-first CSS

### Animation & UI

- **[GSAP](https://greensock.com/gsap/)** - Professional animation library with ScrollTrigger
- **[Lenis](https://lenis.studiofreight.com/)** - Smooth scroll library
- **[Lucide React](https://lucide.dev/)** - Beautiful icon toolkit

### Forms & Validation

- **[React Hook Form](https://react-hook-form.com/)** - Performant forms

### Other

- **[Resend](https://resend.com/)** - Contact email delivery through the server-side API
- **[Next Sitemap](https://github.com/iamvishnusankar/next-sitemap)** - Sitemap generation

## 📋 Prerequisites

- Node.js 18+
- npm, yarn, or pnpm
- Git

## 🚀 Getting Started

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/whyisthissohard113/webtera.git
   
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**

   Copy [`.env.example`](.env.example) to `.env.local` in the repository root. Configure Resend and the enquiry inbox for environments authorised to send mail. The social links and DEV Community feed are optional.

4. **Run the development server**

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗️ Project Structure

```
stackbyte-website/
├── public/                 # Static assets
│   ├── favicon.ico
│   ├── og-image.jpg
│   └── sitemap.xml
├── src/
│   ├── app/              # Next.js app directory
│   │   ├── api/          # API routes
│   │   │   └── contact/  # Contact form endpoint
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/       # React components
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── SkillsShowcase.tsx
│   │   ├── Contact.tsx
│   │   ├── Footer.tsx
│   │   └── ...
│   ├── lib/              # Utilities
│   │   └── utils.ts
│   └── types/            # TypeScript types
└── package.json
```

## 🎨 Key Components

- **Hero** - Animated hero section with 3D effects
- **About** - Story section with timeline
- **SkillsShowcase** - Interactive skill cards with parallax
- **Process** - How I work section
- **Contact** - Contact form with validation
- **ReadyToStart** - Call-to-action section
- **Footer** - Footer with open source modal

## 🚀 Deployment

### Environment Variables for Production

Use the variables in [`.env.example`](.env.example) for the authorised deployment environment.

- `RESEND_API_KEY`, `EMAIL_FROM` and `CONTACT_EMAIL` configure contact email on the server.
- `NEXT_PUBLIC_SOCIAL_*` and `DEVTO_USERNAME` configure optional social links and the DEV Community feed.

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🔧 Configuration

### Privacy

The first-party `/privacy` route is linked from the contact form and footer. The draft has `noindex` and is omitted from the sitemap pending legal review and publication approval.

### Availability

The real-time availability indicator, status API, navbar polling and desktop tracker were retired. The site no longer exposes availability status or polls a status endpoint.

### Canonical URL and sitemap

The canonical production origin is [webtera.vercel.app](https://webtera.vercel.app). [`src/lib/site.json`](src/lib/site.json) supplies the origin for page metadata, structured data and `next-sitemap`. The production build generates the sitemap and `robots.txt` using [`next-sitemap.config.js`](next-sitemap.config.js).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🔗 Links

- **Live Site**: [webtera](https://webtera.vercel.app)

feedback... best viewed on desktop

and I am still working on the contact form))
- **Repository**: [GitHub](https://github.com/whyisthissohard113/webtera)

## 🙏 Acknowledgments

- Built with amazing open source technologies
- Icons by [Lucide](https://lucide.dev/)
- Animations powered by [GSAP](https://greensock.com/gsap/)

## 🎯 Development Approach

<div align="center">

Reworking Fabrizio La Rosa template

**From concept to deployment, 100% vibe coded!** 🚀

</div>

---


