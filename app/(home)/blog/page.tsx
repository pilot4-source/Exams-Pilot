import type { Metadata } from "next";
import BlogClient from "./blog-client";
import { getAllBlogs } from "@/lib/blogs-db";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Certification Blog | ExamsPilot",
  description:
    "Read certification guides, IT exam preparation tips, career advice, cloud certification roadmaps, cybersecurity guides, and study strategies.",
  keywords: [
    "certification blog",
    "exam preparation",
    "IT certification guides",
    "cloud certification",
    "AWS certification",
    "Azure certification",
    "cybersecurity certification",
    "PMP certification",
    "CCNA certification",
    "exam dumps",
    "practice questions"
  ],
  alternates: {
    canonical: "/blog"
  },
  openGraph: {
    title: "Certification Blog | ExamsPilot",
    description:
      "Explore detailed certification guides, study tips, career advice, and IT exam preparation resources.",
    url: "/blog",
    siteName: "ExamsPilot",
    type: "website"
  }
};

export default async function BlogPage() {
  const blogs = await getAllBlogs();
  return <BlogClient blogs={blogs} />;
}