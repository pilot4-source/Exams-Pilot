"use client";

import Link from "next/link";
import { CheckCircle, Mail, ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "@/app/cart/CartProvider";

export default function CheckoutSuccessPage() {
  const { clear } = useCart();

  useEffect(() => {
    // Clear the cart on successful checkout
    clear();
  }, [clear]);
  return (
    <main className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-900/5 p-8 sm:p-10 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle className="h-10 w-10" />
        </div>

        <h1 className="text-3xl font-extrabold text-slate-950 mb-3">
          Payment Successful!
        </h1>
        
        <p className="text-slate-600 text-lg mb-8">
          Thank you for choosing ExamsPilot for your certification preparation.
        </p>

        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 mb-8 text-left">
          <div className="flex items-start gap-4">
            <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#65be08]/10 text-[#229d13]">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-950 text-lg">What happens next?</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Your payment has been securely processed. Our team is now preparing your files. 
                You will receive your exam PDF materials in your email inbox <strong className="text-slate-900">within 24 hours</strong>.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                A receipt has also been sent to your email address. If you have any questions, our support team is available 24/7.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/exams"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#65be08] px-8 py-4 text-sm font-bold text-white transition-all duration-300 hover:bg-[#229d13] shadow-md shadow-[#65be08]/20"
        >
          Explore More Exams
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
