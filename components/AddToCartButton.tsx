// components/AddToCartButton.tsx
"use client";

import { useCart } from "@/app/cart/CartProvider";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";

export default function AddToCartButton({
  vendorSlug, slug, title, code, price
}: {
  vendorSlug: string;
  slug: string;
  title: string;
  code: string;
  price: number;
}) {
  const { add } = useCart();

  const handleClick = () => {
    add({ vendorSlug, slug, title, code, price, qty: 1 });
  };

  return (
    <Link prefetch={true} href="/checkout">
      <Button onClick={handleClick} className="w-full cursor-pointer">
        <ShoppingCart className="mr-2 h-4 w-4" />
        Add to cart
      </Button>
    </Link>
  );
}