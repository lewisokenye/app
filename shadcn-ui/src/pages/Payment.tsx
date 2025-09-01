import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { DollarSign, CreditCard, Smartphone, Heart, Users, Utensils } from 'lucide-react';
import { toast } from 'sonner';

export const Payment: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [donorName, setDonorName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'mpesa' | null>(null);
  const [phone, setPhone] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const predefinedAmounts = [10, 25, 50, 100, 250];

  const impactMessages = {
    10: "Provides 2 meals for families in need",
    25: "Feeds a family of 4 for a day",
    50: "Supports food distribution for a week",
    100: "Helps stock a community food pantry",
    250: "Sponsors a community meal event"
  };

  const handleStripePayment = async () => {
    if (!amount || !donorName) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsProcessing(true);
    
    try {
      // In production, this would integrate with actual Stripe
      // For demo purposes, we'll simulate a successful payment
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success(`Thank you ${donorName}! Your donation of $${amount} has been processed.`);
      
      // Reset form
      setAmount('');
      setDonorName('');
      setPaymentMethod(null);
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMpesaPayment = async () => {
    if (!amount || !phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsProcessing(true);
    
    try {
      // In production, this would integrate with actual M-Pesa API
      // For demo purposes, we'll simulate an STK push
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success(`STK push sent to ${phone}. Please complete the payment on your phone.`);
      
      // Reset form
      setAmount('');
      setPhone('');
      setPaymentMethod(null);
    } catch (error) {
      toast.error('M-Pesa payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getImpactMessage = (amt: string) => {
    const numAmount = parseInt(amt);
    const closest = predefinedAmounts.reduce((prev, curr) => 
      Math.abs(curr - numAmount) < Math.abs(prev - numAmount) ? curr : prev
    );
    return impactMessages[closest as keyof typeof impactMessages] || "Makes a meaningful difference in fighting hunger";
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Make a Donation</h1>
        <p className="text-lg text-gray-600">
          Your contribution helps provide meals and support to families in need
        </p>
      </div>

      {/* Impact Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="text-center">
          <CardContent className="p-6">
            <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">2,847</div>
            <div className="text-sm text-gray-600">Families Helped</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-6">
            <Utensils className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">15,230</div>
            <div className="text-sm text-gray-600">Meals Provided</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-6">
            <Heart className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">$47,890</div>
            <div className="text-sm text-gray-600">Total Raised</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Donation Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5" />
              <span>Choose Your Donation</span>
            </CardTitle>
            <CardDescription>
              Every contribution makes a difference
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Amount Selection */}
            <div className="space-y-3">
              <Label>Donation Amount (USD)</Label>
              <div className="grid grid-cols-3 gap-2">
                {predefinedAmounts.map((amt) => (
                  <Button
                    key={amt}
                    variant={amount === amt.toString() ? "default" : "outline"}
                    onClick={() => setAmount(amt.toString())}
                    className="text-sm"
                  >
                    ${amt}
                  </Button>
                ))}
              </div>
              <Input
                type="number"
                placeholder="Custom amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
              />
            </div>

            {/* Impact Message */}
            {amount && (
              <Alert>
                <Heart className="h-4 w-4" />
                <AlertDescription>
                  <strong>${amount}</strong> {getImpactMessage(amount)}
                </AlertDescription>
              </Alert>
            )}

            {/* Payment Method Selection */}
            <div className="space-y-3">
              <Label>Payment Method</Label>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant={paymentMethod === 'stripe' ? "default" : "outline"}
                  onClick={() => setPaymentMethod('stripe')}
                  className="flex items-center space-x-2 h-12"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Credit Card</span>
                </Button>
                <Button
                  variant={paymentMethod === 'mpesa' ? "default" : "outline"}
                  onClick={() => setPaymentMethod('mpesa')}
                  className="flex items-center space-x-2 h-12"
                >
                  <Smartphone className="h-4 w-4" />
                  <span>M-Pesa</span>
                </Button>
              </div>
            </div>

            {/* Payment Forms */}
            {paymentMethod === 'stripe' && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="donor-name">Full Name</Label>
                  <Input
                    id="donor-name"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>
                <Button 
                  onClick={handleStripePayment}
                  disabled={isProcessing}
                  className="w-full"
                >
                  {isProcessing ? 'Processing...' : `Donate $${amount || '0'}`}
                </Button>
                <p className="text-xs text-gray-500 text-center">
                  Secure payment powered by Stripe
                </p>
              </div>
            )}

            {paymentMethod === 'mpesa' && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="254712345678"
                  />
                </div>
                <Button 
                  onClick={handleMpesaPayment}
                  disabled={isProcessing}
                  className="w-full"
                >
                  {isProcessing ? 'Sending STK Push...' : `Pay KES ${Math.round(parseFloat(amount || '0') * 130)}`}
                </Button>
                <p className="text-xs text-gray-500 text-center">
                  You'll receive an STK push on your phone
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Donations */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Donations</CardTitle>
            <CardDescription>
              See how others are making a difference
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: 'Anonymous', amount: 50, time: '2 minutes ago' },
                { name: 'Sarah M.', amount: 25, time: '15 minutes ago' },
                { name: 'John D.', amount: 100, time: '1 hour ago' },
                { name: 'Anonymous', amount: 20, time: '2 hours ago' },
                { name: 'Maria L.', amount: 75, time: '3 hours ago' },
              ].map((donation, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Heart className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{donation.name}</div>
                      <div className="text-xs text-gray-500">{donation.time}</div>
                    </div>
                  </div>
                  <Badge variant="secondary">${donation.amount}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};