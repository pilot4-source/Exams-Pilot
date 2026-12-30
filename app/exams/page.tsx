import { getVendorsDb } from "@/lib/catalog-db";
import { VendorCards } from "../(home)/exams/vendors-client";

export const dynamic = "force-dynamic";

export default async function ExamsPage() {
  const vendors = await getVendorsDb();

  return (
    <main className="min-h-[65vh] bg-slate-50 py-12 lg:py-16">
      <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
        <p className="text-sm font-bold uppercase tracking-wide text-[#229d13]">
          Browse by Vendor
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">
          Find exams by vendor
        </h1>
        {vendors.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-8 xl:grid-cols-4 xl:gap-5">
            <VendorCards vendors={vendors} />
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            Vendor listings are currently unavailable.
          </p>
        )}
      </section>
    </main>
  );
}
