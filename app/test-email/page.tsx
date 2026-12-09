"use client";

import { useState } from "react";

export default function TestEmailPage() {
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const testEmail = async () => {
    setLoading(true);
    setResult("Testing...");
    
    try {
      const response = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "test",
          userEmail: "test@example.com"
        })
      });

      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Email Notification Test</h1>
      <button
        onClick={testEmail}
        disabled={loading}
        className="bg-[#65be08]/100 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {loading ? "Testing..." : "Test Email API"}
      </button>
      
      {result && (
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h3 className="font-bold">API Response:</h3>
          <pre className="text-sm">{result}</pre>
        </div>
      )}
    </div>
  );
}


