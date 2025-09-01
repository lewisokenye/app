import React, { useEffect, useState } from "react";
import DonationCard from "./DonationCard";

export default function Marketplace(){
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchDonations(){
    setLoading(true);
    const res = await fetch("http://localhost:5000/api/donations/food");
    const data = await res.json();
    setDonations(data);
    setLoading(false);
  }
  useEffect(()=> { fetchDonations(); }, []);

  async function claim(id){
    const res = await fetch(`http://localhost:5000/api/donations/food/${id}/claim`, { method: "POST" });
    const json = await res.json();
    alert(json.message || "Claimed");
    fetchDonations();
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-2xl font-bold text-green-700 mb-4">Available Food Donations</h2>
      {loading ? <p>Loading...</p> : (
        <div className="grid md:grid-cols-2 gap-4">
          {donations.length === 0 && <p>No donations available right now.</p>}
          {donations.map(d => <DonationCard key={d.id} donation={d} onClaim={()=>claim(d.id)}/>)}
        </div>
      )}
    </div>
  );
}
