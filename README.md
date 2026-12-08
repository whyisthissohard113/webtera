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
- 📧 **Contact Form** - Integrated contact form with Cloudflare Turnstile
- 🔒 **First-party Privacy Notice** - Draft notice served from `/privacy`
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
- **[React Turnstile](https://github.com/marsidev/react-turnstile)** - Cloudflare Turnstile integration

### Other

- **[Axios](https://axios-http.com/)** - HTTP client
- **[Nodemailer](https://nodemailer.com/)** - Email sending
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

   Create a `.env.local` file in the root directory:

   ```env
   # Contact Form (Brevo/SendGrid)
   SMTP_HOST=smtp-relay.brevo.com
   SMTP_PORT=587
   SMTP_USER=your_email@example.com
   SMTP_PASS=your_password
   SMTP_FROM=your_email@example.com
   SMTP_TO=recipient@example.com

   # Cloudflare Turnstile
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_site_key
   TURNSTILE_SECRET_KEY=your_secret_key

   # Social Links
   NEXT_PUBLIC_SOCIAL_GITHUB=https://github.com/yourusername
   NEXT_PUBLIC_SOCIAL_LINKEDIN=https://linkedin.com/in/yourprofile
   NEXT_PUBLIC_SOCIAL_DEVTO=https://dev.to/yourusername
   ```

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

Make sure to set all environment variables in your deployment platform:

- `SMTP_*` - Email configuration
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` - Cloudflare Turnstile
- `TURNSTILE_SECRET_KEY` - Cloudflare Turnstile secret
- `NEXT_PUBLIC_SOCIAL_*` - Social media links

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🔧 Configuration

### Privacy

The privacy notice is served from the first-party `/privacy` route (`src/app/privacy/page.tsx`) and is linked from the contact form and footer. The notice is a draft pending legal review; do not treat it as a final or compliance-approved policy.

### Availability

The real-time availability indicator, status API, navbar polling and desktop tracker were retired. The site no longer exposes availability status or polls a status endpoint.

### Email Setup (Brevo)

See [`BREVO-SMTP-SETUP.md`](BREVO-SMTP-SETUP.md) for detailed email configuration instructions.

### Sitemap

The sitemap is automatically generated on build using `next-sitemap`. Configuration is in `next-sitemap.config.js`.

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


