import React, { useState, useEffect } from 'react';
import { apiClient, FoodDonation, AIFoodAdvice } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Plus, MapPin, Clock, User, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export const Donations: React.FC = () => {
  const [donations, setDonations] = useState<FoodDonation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<AIFoodAdvice | null>(null);
  const [isGettingAdvice, setIsGettingAdvice] = useState(false);
  
  const [newDonation, setNewDonation] = useState({
    name: '',
    foodType: '',
    quantity: '',
    location: ''
  });

  useEffect(() => {
    loadDonations();
  }, []);

  const loadDonations = async () => {
    setIsLoading(true);
    const data = await apiClient.getFoodDonations();
    setDonations(data);
    setIsLoading(false);
  };

  const handleCreateDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await apiClient.createFoodDonation(newDonation);
    
    if (result.success) {
      toast.success('Food donation created successfully!');
      setNewDonation({ name: '', foodType: '', quantity: '', location: '' });
      setIsDialogOpen(false);
      loadDonations();
    } else {
      toast.error(result.message);
    }
  };

  const handleClaimDonation = async (id: number) => {
    const result = await apiClient.claimDonation(id);
    
    if (result.success) {
      toast.success('Donation claimed successfully!');
      loadDonations();
    } else {
      toast.error(result.message);
    }
  };

  const getFoodAdvice = async () => {
    if (!newDonation.foodType) {
      toast.error('Please enter a food type first');
      return;
    }
    
    setIsGettingAdvice(true);
    const result = await apiClient.getFoodAdvice(newDonation.foodType);
    
    if (result.success && result.data) {
      setAiAdvice(result.data);
    } else {
      toast.error('Failed to get AI advice. Feature may not be available in demo mode.');
    }
    
    setIsGettingAdvice(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Food Donations</h1>
          <p className="text-gray-600">Share surplus food and help fight hunger</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>Donate Food</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create Food Donation</DialogTitle>
              <DialogDescription>
                Share your surplus food with those in need
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleCreateDonation} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="donor-name">Your Name</Label>
                <Input
                  id="donor-name"
                  value={newDonation.name}
                  onChange={(e) => setNewDonation({ ...newDonation, name: e.target.value })}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="food-type">Food Type</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={getFoodAdvice}
                    disabled={isGettingAdvice}
                    className="flex items-center space-x-1"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Get AI Tips</span>
                  </Button>
                </div>
                <Input
                  id="food-type"
                  value={newDonation.foodType}
                  onChange={(e) => setNewDonation({ ...newDonation, foodType: e.target.value })}
                  placeholder="e.g., Rice, Bread, Vegetables"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  value={newDonation.quantity}
                  onChange={(e) => setNewDonation({ ...newDonation, quantity: e.target.value })}
                  placeholder="e.g., 5kg, 10 loaves, 2 bags"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="location">Pickup Location</Label>
                <Textarea
                  id="location"
                  value={newDonation.location}
                  onChange={(e) => setNewDonation({ ...newDonation, location: e.target.value })}
                  placeholder="Address or general area for pickup"
                  required
                />
              </div>
              
              {aiAdvice && (
                <Alert>
                  <Sparkles className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <div>
                        <strong>Safety Tips:</strong>
                        <ul className="list-disc list-inside text-sm mt-1">
                          {aiAdvice.safety_tips?.map((tip: string, index: number) => (
                            <li key={index}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                      {aiAdvice.recipe && (
                        <div>
                          <strong>Recipe Suggestion:</strong>
                          <p className="text-sm">{aiAdvice.recipe.title} - {aiAdvice.recipe.servings}</p>
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              )}
              
              <Button type="submit" className="w-full">
                Create Donation
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Donations Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : donations.length === 0 ? (
        <Card className="text-center p-12">
          <CardContent>
            <div className="space-y-4">
              <div className="text-gray-400">
                <Plus className="h-16 w-16 mx-auto mb-4" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">No donations available</h3>
              <p className="text-gray-600">Be the first to share food with the community!</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donations.map((donation) => (
            <Card key={donation.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{donation.foodType}</CardTitle>
                  <Badge variant="secondary">{donation.quantity}</Badge>
                </div>
                <CardDescription className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>by {donation.name}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{donation.location}</span>
                  </div>
                  
                  {donation.created_at && (
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      <span>{new Date(donation.created_at).toLocaleDateString()}</span>
                    </div>
                  )}
                  
                  <Button 
                    onClick={() => handleClaimDonation(donation.id!)}
                    className="w-full mt-4"
                  >
                    Claim Donation
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};