import { getVendorsDb } from "@/lib/catalog-db";
import VendorsClient from "../exams/vendors-client";

export const revalidate = 60;

export default async function VendorsPage() {
  const vendors = await getVendorsDb();
  return <VendorsClient vendors={vendors} />;
}
