import { Metadata } from "next";
import { getVendorBySlugDb, getExamsByVendorDb } from "@/lib/catalog-db";
import VendorExamClient from "./vendor-client";

export const revalidate = 60;

type Props = {
  params: Promise<{ vendor: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { vendor } = await params;
  const vendorObj = await getVendorBySlugDb(vendor);

  if (!vendorObj) {
    return {
      title: "Vendor Not Found | ExamsPilot",
    };
  }

  const vendorName = vendorObj.name;

  return {
    title: `${vendorName} Certification Practice Tests & Training Resources | ExamsPilot`,
    description: `Master ${vendorName} certification objectives with focused practice questions, study resources, and structured exam preparation tools. Learn smarter and prepare with confidence at ExamsPilot.`,
  };
}

export default async function VendorExamPage({ params }: Props) {
  const { vendor } = await params;
  const vendorObj = await getVendorBySlugDb(vendor);
  const exams = vendorObj ? await getExamsByVendorDb(vendorObj.slug) : [];
  return <VendorExamClient vendor={vendor} vendorObj={vendorObj} exams={exams} />;
}
