// components/AddToCartButton.tsx
"use client";

import { useRouter } from "next/navigation";
import { useCart } from "@/app/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";

export default function AddToCartButton({
  slug,
  vendorSlug,
  title,
  code,
  price,
}: {
  slug: string;
  vendorSlug?: string;
  title: string;
  code: string;
  price: number;
}) {
  const router = useRouter();
  const { add } = useCart();

  return (
    <Button
      type="button"
      onClick={() => {
        add({ slug, vendorSlug, title, code, price, qty: 1 });
        router.push("/checkout");
      }}
      className="w-full cursor-pointer !rounded-full !bg-[#65be08] text-white font-bold hover:!bg-[#229d13]"
    >
      <ShoppingCart className="mr-2 h-4 w-4" />
      Add to cart
    </Button>
  );
}
