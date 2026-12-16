"use client";

import { gsap } from "gsap";
import { Github, Linkedin, Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useBackground } from "../context/BackgroundContext";
import Button from "./Button";
import Logo from "./Logo";

function DevToIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide lucide-book-open"
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

const navLinks = [
  { name: "Our Story", href: "#about" },
  { name: "How We Work", href: "#process" },
  { name: "Expertise", href: "#services" },
  { name: "Posts", href: "#posts" },
];

export default function Navbar({ hasPosts = true }: { hasPosts?: boolean }) {
  const visibleNavLinks = hasPosts
    ? navLinks
    : navLinks.filter((link) => link.href !== "#posts");
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { cycleTheme } = useBackground();
  const navRef = useRef<HTMLElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const hamburgerLine1Ref = useRef<HTMLSpanElement>(null);
  const hamburgerLine2Ref = useRef<HTMLSpanElement>(null);
  const hamburgerLine3Ref = useRef<HTMLSpanElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuContentRef = useRef<HTMLDivElement>(null);
  const mobileMenuLinksRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!navRef.current) return;

    gsap.to(navRef.current, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: "power2.out",
      delay: 0.2,
    });
  }, []);

  useEffect(() => {
    if (
      !hamburgerLine1Ref.current ||
      !hamburgerLine2Ref.current ||
      !hamburgerLine3Ref.current
    )
      return;

    if (mobileMenuOpen) {
      gsap.to(hamburgerLine1Ref.current, { rotate: 45, y: 6, duration: 0.3 });
      gsap.to(hamburgerLine2Ref.current, { opacity: 0, duration: 0.3 });
      gsap.to(hamburgerLine3Ref.current, {
        rotate: -45,
        y: -10,
        duration: 0.3,
      });
    } else {
      gsap.to(hamburgerLine1Ref.current, { rotate: 0, y: 0, duration: 0.3 });
      gsap.to(hamburgerLine2Ref.current, { opacity: 1, duration: 0.3 });
      gsap.to(hamburgerLine3Ref.current, { rotate: 0, y: 0, duration: 0.3 });
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuRef.current || !mobileMenuContentRef.current) return;

    const links = mobileMenuLinksRef.current.filter(Boolean);

    if (mobileMenuOpen) {
      gsap.set(mobileMenuRef.current, {
        clipPath: "circle(0% at 100% 0%)",
        opacity: 0,
      });
      gsap.to(mobileMenuRef.current, {
        opacity: 1,
        clipPath: "circle(150% at 100% 0%)",
        duration: 0.5,
        ease: "power2.out",
      });

      gsap.set(links, {
        y: 20,
        opacity: 0,
      });
      gsap.to(links, {
        y: 0,
        opacity: 1,
        duration: 0.4,
        stagger: 0.1,
        delay: 0.2,
        ease: "power2.out",
      });
    } else {
      gsap.to(links, {
        y: 20,
        opacity: 0,
        duration: 0.3,
        stagger: 0.05,
        ease: "power2.in",
      });
      gsap.to(mobileMenuRef.current, {
        opacity: 0,
        clipPath: "circle(0% at 100% 0%)",
        duration: 0.5,
        delay: 0.2,
        ease: "power2.in",
      });
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileMenuOpen(false);
        toggleButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") return;

      const toggle = toggleButtonRef.current;
      const menu = mobileMenuRef.current;
      const links = menu?.querySelectorAll<HTMLAnchorElement>("a[href]");
      if (!toggle || !menu || !links?.length) return;

      const lastLink = links[links.length - 1];
      const active = document.activeElement;
      const focusOutside = active !== toggle && !menu.contains(active);
      const atBoundary = event.shiftKey ? active === toggle : active === lastLink;
      if (focusOutside || atBoundary) {
        event.preventDefault();
        (event.shiftKey ? lastLink : toggle).focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <nav
        style={{
          transform: `translateY(-150px)`,
        }}
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-[9999] transition-[height,background-color,box-shadow,backdrop-filter] duration-500 ${
          isScrolled
            ? "bg-black/30 backdrop-blur-md h-20 sm:h-16 shadow-lg"
            : "bg-black/0 backdrop-blur-sm h-20 sm:h-24"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <Link
            href="/"
            className="block w-36 sm:w-44 transition-opacity relative z-50 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Home"
          >
            <Logo
              className="w-full h-auto"
              delay={1.2}
              onIconClick={cycleTheme}
            />
          </Link>

          {/* Desktop Menu - Minimal & Modern */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            {visibleNavLinks.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`text-sm font-medium transition-colors relative group cursor-pointer ${
                  isScrolled
                    ? "text-gray-300 hover:text-white"
                    : "text-white/90 hover:text-white"
                }`}
              >
                {item.name}
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-primary group-hover:w-full transition-[width] duration-300" />
              </Link>
            ))}

            <div className="w-px h-6 bg-white/10 mx-2" />
            <div className="hidden md:flex items-center gap-6 lg:gap-4">
              <Button href="#contact" variant="gradient" size="sm">
                Let&apos;s Talk
              </Button>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center gap-3">
            <button
              ref={toggleButtonRef}
              className="text-white relative z-50 p-2 cursor-pointer rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1117]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              <div className="w-6 h-6 flex flex-col justify-center items-center gap-1.5">
                <span
                  ref={hamburgerLine1Ref}
                  className="w-full h-0.5 bg-white block origin-center"
                />
                <span
                  ref={hamburgerLine2Ref}
                  className="w-full h-0.5 bg-white block"
                />
                <span
                  ref={hamburgerLine3Ref}
                  className="w-full h-0.5 bg-white block origin-center"
                />
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Fullscreen Menu Overlay */}
      <div
        id="mobile-menu"
        ref={mobileMenuRef}
        className="fixed inset-0 z-40 bg-[#0D1117]/95 backdrop-blur-xl flex items-center justify-center"
        style={{ display: mobileMenuOpen ? "flex" : "none" }}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          ref={mobileMenuContentRef}
          className="flex flex-col items-center gap-8 text-center"
        >
          {visibleNavLinks.map((item, i) => (
            <div
              key={item.name}
              ref={(el) => {
                mobileMenuLinksRef.current[i] = el;
              }}
            >
              <Link
                href={item.href}
                className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 hover:to-primary transition-colors cursor-pointer tracking-tight"
                onClick={() => {
                  setMobileMenuOpen(false);
                  toggleButtonRef.current?.focus();
                }}
              >
                {item.name}
              </Link>
            </div>
          ))}

          <div
            ref={(el) => {
              mobileMenuLinksRef.current[visibleNavLinks.length] = el;
            }}
            className="flex gap-8 mt-8"
          >
            <a
              href={process.env.NEXT_PUBLIC_SOCIAL_GITHUB || "#"}
              target="_blank"
              aria-label="GitHub"
              className="text-gray-400 hover:text-white cursor-pointer transition-colors transform hover:scale-110"
            >
              <Github className="w-6 h-6" />
            </a>
            <a
              href={process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || "#"}
              target="_blank"
              aria-label="LinkedIn"
              className="text-gray-400 hover:text-white cursor-pointer transition-colors transform hover:scale-110"
            >
              <Linkedin className="w-6 h-6" />
            </a>
            <a
              href={process.env.NEXT_PUBLIC_SOCIAL_DEVTO || "#"}
              target="_blank"
              aria-label="Dev.to"
              className="text-gray-400 hover:text-white cursor-pointer transition-colors transform hover:scale-110"
            >
              <DevToIcon />
            </a>
            <a
              href="#contact"
              aria-label="Contact"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                const element = document.getElementById("contact");
                if (element) {
                  element.scrollIntoView({ behavior: "smooth" });
                }
                toggleButtonRef.current?.focus();
              }}
              className="text-gray-400 hover:text-white cursor-pointer transition-colors transform hover:scale-110"
            >
              <Mail className="w-6 h-6" />
            </a>
          </div>
        </div>
      </div>

    </>
  );
}
