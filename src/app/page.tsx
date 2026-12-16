import {
  DeferredBackgroundEffects,
  DeferredFloatingElements,
} from "@/components/DeferredEffects";
import DevToPosts from "@/components/DevToPosts";
import { getDevToCover } from "@/lib/devToCover";
import site from "@/lib/site.json";
import type { Metadata } from "next";
import dynamic from "next/dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: site.title,
    description: site.description,
    siteName: "Webtera",
    images: [site.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: [site.socialImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

async function getDevToPosts() {
  try {
    const devToUsername = process.env.DEVTO_USERNAME;
    if (!devToUsername) {
      return [];
    }

    const response = await fetch(
      `https://dev.to/api/articles?username=${devToUsername}&per_page=3&page=1`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "Webtera Website",
        },
        next: { revalidate: 3600 },
      }
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      return [];
    }

    return data.map(
      (article: {
        id: number;
        title?: string;
        description?: string;
        url?: string;
        cover_image?: string;
        published_at?: string;
        reading_time_minutes?: number;
        public_reactions_count?: number;
        positive_reactions_count?: number;
        tag_list?: string[];
        tags?: string;
      }) => {
        const tagList =
          article.tag_list || (article.tags ? article.tags.split(", ") : []);

        return {
          id: article.id.toString(),
          title: article.title || "Untitled",
          description: article.description || "",
          url: article.url || `https://dev.to/${devToUsername}/${article.id}`,
          image: getDevToCover(article.cover_image),
          publishedAt: article.published_at || new Date().toISOString(),
          readTime: article.reading_time_minutes,
          reactions:
            article.public_reactions_count || article.positive_reactions_count,
          tags: tagList,
        };
      }
    );
  } catch (error) {
    console.error("Error fetching dev.to posts:", error);
    return [];
  }
}

const Hero = dynamic(() => import("@/components/Hero"), {
  loading: () => null,
});

const Navbar = dynamic(() => import("@/components/Navbar"), {
  loading: () => null,
});

import About from "@/components/About";

const Contact = dynamic(() => import("@/components/Contact"), {
  loading: () => null,
});

const Footer = dynamic(() => import("@/components/Footer"), {
  loading: () => null,
});

const Process = dynamic(() => import("@/components/Process"), {
  loading: () => null,
});

const ReadyToStart = dynamic(() => import("@/components/ReadyToStart"), {
  loading: () => null,
});

const SkillsShowcase = dynamic(() => import("@/components/SkillsShowcase"), {
  loading: () => null,
});

export default async function Home() {
  const posts = await getDevToPosts();
  return (
    <>
      <DeferredBackgroundEffects />
      <Navbar hasPosts={posts.length > 0} />

      <main className="text-foreground selection:bg-primary/30 relative">
        <DeferredFloatingElements />
        <Hero />
        <About />
        <Process />
        <SkillsShowcase />
        <ReadyToStart />
        <DevToPosts posts={posts} />
        <Contact />
        <Footer hasPosts={posts.length > 0} />
      </main>
    </>
  );
}
