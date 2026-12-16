import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getVerifiedSupabaseUser } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import RetryCaptureButton from "@/app/checkout/success/retry-capture-button";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderID?: string }>;
}) {
  const { orderID } = await searchParams;
  if (!orderID || !/^[A-Za-z0-9-]{5,64}$/.test(orderID)) notFound();

  const user = await getVerifiedSupabaseUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/checkout/success?orderID=${orderID}`)}`);
  }

  const { data: order, error } = await createSupabaseAdminClient()
    .from("orders")
    .select("id,items,total,currency,status")
    .eq("paypal_order_id", orderID)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error("Could not verify the checkout order.");
  }
  if (!order) notFound();

  const items = parseOrderItems(order.items);
  const paid = order.status === "paid";
  const failed = order.status === "failed" || order.status === "cancelled";

  return (
    <main className="min-h-[65vh] bg-slate-50 px-4 py-14 sm:px-6">
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10">
        <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-black ${paid ? "bg-green-100 text-green-700" : failed ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
          {paid ? "✓" : failed ? "!" : "…"}
        </div>
        <h1 className="mt-5 text-3xl font-extrabold text-slate-950">
          {paid ? "Payment complete" : failed ? "Payment not completed" : "Payment processing"}
        </h1>
        <p className="mt-3 text-slate-600">
          {paid
            ? "PayPal confirmed your payment. Exam access has been linked to your account."
            : failed
              ? "This order was not completed. No exam access was provisioned."
              : "We are still confirming this order. Access will appear here after server verification; please do not create a duplicate payment."}
        </p>

        {paid && (
          <ul className="mx-auto mt-6 max-w-md divide-y divide-slate-100 text-left">
            {items.map((item, index) => (
              <li key={`${item.code}-${index}`} className="flex items-center justify-between gap-4 py-3">
                <span className="font-semibold text-slate-800">{item.title}</span>
                <span className="shrink-0 text-sm text-slate-500">{item.code}</span>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-5 text-sm font-semibold text-slate-700">
          Order total: {order.currency} {Number(order.total).toFixed(2)}
        </p>
        <Link
          href={paid ? "/my-exams" : failed ? "/checkout" : "/my-exams"}
          className="mt-7 inline-flex rounded-lg bg-[#65be08] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#229d13]"
        >
          {paid ? "View my exams" : failed ? "Return to checkout" : "Check my exams"}
        </Link>
        {!paid && !failed && <RetryCaptureButton orderID={orderID} />}
      </section>
    </main>
  );
}

function parseOrderItems(value: Json): Array<{ code: string; title: string }> {
  if (!Array.isArray(value)) {
    throw new Error("The persisted order contains invalid exam items.");
  }
  return value.map((item) => {
    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item) ||
      typeof item.code !== "string" ||
      typeof item.title !== "string"
    ) {
      throw new Error("The persisted order contains invalid exam items.");
    }
    return { code: item.code, title: item.title };
  });
}
