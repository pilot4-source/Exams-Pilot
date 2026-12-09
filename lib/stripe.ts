import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;

if (!secretKey && process.env.NODE_ENV === "production") {
  console.warn("STRIPE_SECRET_KEY is missing in production!");
}

export const stripe = new Stripe(secretKey || "dummy_key", {
  apiVersion: "2025-01-27" as any, // Use a safe fallback or specific version
});
