import React, { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePromise = loadStripe("pk_test_replace_with_yours");

function Inner({ amount, donorName }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!amount || amount <= 0) return alert("Enter valid amount");
    setProcessing(true);

    // Create PaymentIntent on backend
    const res = await fetch("http://localhost:5000/api/payments/stripe/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, donorName })
    });
    const { clientSecret, id } = await res.json();

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: elements.getElement(CardElement) }
    });

    if (result.error) {
      alert(result.error.message);
    } else if (result.paymentIntent && result.paymentIntent.status === "succeeded") {
      // record donation in backend
      await fetch("http://localhost:5000/api/donations/money/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: donorName || "Anonymous",
          amount,
          paymentMethod: "stripe",
          reference: result.paymentIntent.id || id
        })
      });
      alert("Thank you — donation successful!");
    }
    setProcessing(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="p-3 border rounded"><CardElement /></div>
      <button disabled={!stripe || processing} className="w-full bg-green-600 text-white py-2 rounded">
        {processing ? "Processing..." : `Donate $${amount || 0}`}
      </button>
    </form>
  );
}

export default function MoneyDonationStripe({ amount, donorName }) {
  return (
    <Elements stripe={stripePromise}>
      <Inner amount={amount} donorName={donorName}/>
    </Elements>
  );
}
