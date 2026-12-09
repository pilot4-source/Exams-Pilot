export async function GET() {
    return Response.json({
      pk_len: (process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '').length,
      has_sk: !!process.env.STRIPE_SECRET_KEY,
      cwd: process.cwd(),
    })
  }
  
