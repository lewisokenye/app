import React, { useState } from "react";

export default function MpesaForm({ amount, donorName }) {
  const [phone, setPhone] = useState("");

  async function sendStk(e) {
    e.preventDefault();
    if (!phone) return alert("Enter phone (e.g., 2547XXXXXXXX)");

    const res = await fetch("http://localhost:5000/api/payments/mpesa/stkpush", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, amount, donorName })
    });
    const data = await res.json();
    if (data.success) {
      alert("M-Pesa prompt sent. Please complete payment on your phone.");
    } else {
      alert("Error initiating M-Pesa: " + (data.error || JSON.stringify(data)));
    }
  }

  return (
    <form onSubmit={sendStk} className="space-y-3">
      <input value={phone} onChange={(e)=>setPhone(e.target.value)} name="phone" placeholder="Phone (e.g., 2547...)" className="w-full p-2 border rounded"/>
      <button type="submit" className="w-full bg-orange-500 text-white py-2 rounded">Pay {amount ? `$${amount}` : ""} via M-Pesa</button>
    </form>
  );
}
