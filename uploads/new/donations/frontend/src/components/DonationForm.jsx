import React, { useState } from "react";
import MoneyDonationStripe from "./MoneyDonationStripe";
import MpesaForm from "./MpesaForm";

export default function DonationForm() {
  const [type, setType] = useState("food");
  const [formData, setFormData] = useState({
    name: "",
    foodType: "",
    quantity: "",
    location: "",
    amount: 0
  });

  function handleChange(e) {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function submitFood(e) {
    e.preventDefault();
    // post food donation to backend
    const res = await fetch("http://localhost:5000/api/donations/food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.name,
        foodType: formData.foodType,
        quantity: formData.quantity,
        location: formData.location
      })
    });
    const json = await res.json();
    alert(json.message || "Saved");
    // clear form
    setFormData({ name: "", foodType: "", quantity: "", location: "", amount: 0 });
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-green-700 mb-4">Make a Donation</h2>

      <div className="flex gap-3 mb-4">
        <button onClick={() => setType("food")} className={`px-4 py-2 rounded-xl ${type==="food" ? "bg-green-600 text-white" : "bg-gray-100"}`}>Food</button>
        <button onClick={() => setType("money")} className={`px-4 py-2 rounded-xl ${type==="money" ? "bg-orange-500 text-white" : "bg-gray-100"}`}>Money</button>
      </div>

      {type === "food" ? (
        <form onSubmit={submitFood} className="space-y-3">
          <input name="name" value={formData.name} onChange={handleChange} placeholder="Your name" className="w-full p-3 border rounded-xl"/>
          <input name="foodType" value={formData.foodType} onChange={handleChange} placeholder="Type of food (e.g., cooked rice)" className="w-full p-3 border rounded-xl"/>
          <input name="quantity" value={formData.quantity} onChange={handleChange} placeholder="Quantity (e.g., 20 meals)" className="w-full p-3 border rounded-xl"/>
          <input name="location" value={formData.location} onChange={handleChange} placeholder="Pickup location" className="w-full p-3 border rounded-xl"/>
          <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-xl">Submit Food Donation</button>
        </form>
      ) : (
        <div className="space-y-4">
          <input name="name" value={formData.name} onChange={handleChange} placeholder="Your name" className="w-full p-3 border rounded-xl"/>
          <input name="amount" value={formData.amount} onChange={handleChange} placeholder="Amount (USD)" type="number" className="w-full p-3 border rounded-xl"/>
          <div className="grid md:grid-cols-2 gap-3">
            {/* Stripe card payment */}
            <div className="p-4 border rounded-xl bg-gray-50">
              <h4 className="font-semibold mb-2">Pay with card (Stripe)</h4>
              <MoneyDonationStripe amount={Number(formData.amount)} donorName={formData.name}/>
            </div>

            {/* M-Pesa mobile money payment */}
            <div className="p-4 border rounded-xl bg-gray-50">
              <h4 className="font-semibold mb-2">Pay with M-Pesa</h4>
              <MpesaForm amount={Number(formData.amount)} donorName={formData.name}/>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
