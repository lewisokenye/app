// API client for HungerLink backend services

export interface FoodDonation {
  id?: number;
  name: string;
  foodType: string;
  quantity: string;
  location: string;
  claimed?: boolean;
  created_at?: string;
}

export interface MoneyDonation {
  name: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
}

export interface AIFoodAdvice {
  safety_tips: string[];
  recipe: {
    title: string;
    instructions: string;
    servings: string;
  };
}

class APIClient {
  private baseUrl: string;

  constructor() {
    // In production, these would be environment variables
    this.baseUrl = process.env.NODE_ENV === 'production' 
      ? 'https://your-backend-domain.com' 
      : 'http://localhost:5000';
  }

  // Food Donations
  async createFoodDonation(donation: FoodDonation): Promise<{ success: boolean; id?: number; message: string }> {
    try {
      // In production, this would call the Node.js backend
      // For now, using localStorage as fallback
      const donations = JSON.parse(localStorage.getItem('hungerlink_food_donations') || '[]');
      const newDonation = {
        ...donation,
        id: Date.now(),
        claimed: false,
        created_at: new Date().toISOString()
      };
      donations.push(newDonation);
      localStorage.setItem('hungerlink_food_donations', JSON.stringify(donations));
      
      return { success: true, id: newDonation.id, message: 'Food donation recorded' };
    } catch (error) {
      return { success: false, message: 'Failed to create donation' };
    }
  }

  async getFoodDonations(): Promise<FoodDonation[]> {
    try {
      // In production: const response = await fetch(`${this.baseUrl}/api/donations/food`);
      const donations = JSON.parse(localStorage.getItem('hungerlink_food_donations') || '[]');
      return donations.filter((d: FoodDonation) => !d.claimed);
    } catch (error) {
      console.error('Error fetching donations:', error);
      return [];
    }
  }

  async claimDonation(id: number): Promise<{ success: boolean; message: string }> {
    try {
      const donations = JSON.parse(localStorage.getItem('hungerlink_food_donations') || '[]');
      const index = donations.findIndex((d: FoodDonation) => d.id === id);
      if (index !== -1) {
        donations[index].claimed = true;
        localStorage.setItem('hungerlink_food_donations', JSON.stringify(donations));
        return { success: true, message: 'Donation claimed successfully' };
      }
      return { success: false, message: 'Donation not found' };
    } catch (error) {
      return { success: false, message: 'Failed to claim donation' };
    }
  }

  // Stripe Payment
  async createPaymentIntent(amount: number, donorName: string): Promise<{ clientSecret?: string; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/stripe/create-payment-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, donorName })
      });
      
      if (!response.ok) {
        throw new Error('Payment intent creation failed');
      }
      
      const data = await response.json();
      return { clientSecret: data.clientSecret };
    } catch (error) {
      console.error('Payment error:', error);
      return { error: 'Failed to create payment intent' };
    }
  }

  // AI Food Advice
  async getFoodAdvice(foodType: string): Promise<{ success: boolean; data?: AIFoodAdvice; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/ai/food-advice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodType })
      });

      if (!response.ok) {
        throw new Error('AI advice request failed');
      }

      const result = await response.json();
      return { success: true, data: result.parsed };
    } catch (error) {
      console.error('AI advice error:', error);
      return { success: false, error: 'Failed to get food advice' };
    }
  }

  // Record money donation after successful payment
  async recordMoneyDonation(donation: MoneyDonation): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/donations/money/record`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donation)
      });

      if (!response.ok) {
        throw new Error('Failed to record donation');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Record donation error:', error);
      return { success: false, message: 'Failed to record donation' };
    }
  }
}

export const apiClient = new APIClient();