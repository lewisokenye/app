import React from "react";

export default function DonationCard({ donation, onClaim }) {
  return (
    <div className="p-4 border rounded-xl">
      <h3 className="text-lg font-semibold text-orange-600">{donation.foodType}</h3>
      <p><strong>Donor:</strong> {donation.name}</p>
      <p><strong>Quantity:</strong> {donation.quantity}</p>
      <p><strong>Location:</strong> {donation.location}</p>
      <p className="text-sm text-gray-500">Posted: {new Date(donation.created_at).toLocaleString()}</p>
      <button onClick={onClaim} className="mt-3 bg-green-600 text-white px-3 py-1 rounded">Claim Donation</button>
    </div>
  );
}
