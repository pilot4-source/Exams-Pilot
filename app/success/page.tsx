export default function SuccessPage({
    searchParams,
  }: { searchParams: { order?: string } }) {
    const orderId = searchParams?.order ?? "N/A";
    return (
      <main className="max-w-2xl mx-auto p-8">
        <h1 className="text-2xl font-semibold mb-3">Payment successful 🎉</h1>
        <p className="mb-6">Thank you for your purchase! Your order has been received. You will receive an email with your exam details at your registered login email within 24 hours. Please make sure to save your Order ID.</p>
        <div className="rounded-md border p-4 bg-white">
          <div className="text-sm text-gray-600">Order ID</div>
          <div className="font-mono">{orderId}</div>
        </div>
      </main>
    );
  }
  
