import React from "react";
import DonationForm from "./components/DonationForm";
import Marketplace from "./components/Marketplace";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-orange-50 p-6">
      <header className="max-w-6xl mx-auto flex justify-between items-center py-6">
        <h1 className="text-3xl font-bold text-green-800">HungerLink</h1>
        <nav>
          <a href="#donate" className="px-3">Donate</a>
          <a href="#marketplace" className="px-3">Marketplace</a>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto space-y-10">
        <section id="donate">
          <DonationForm />
        </section>

        <section id="marketplace">
          <Marketplace />
        </section>
      </main>
    </div>
  );
}
