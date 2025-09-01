import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, Phone, Globe, Search, Navigation } from 'lucide-react';

export const Locations: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Mock data for food sources - in production this would come from the backend
  const foodSources = [
    {
      id: 1,
      name: 'Community Food Bank',
      category: 'food_bank',
      address: '123 Main Street, Downtown',
      phone: '+1 (555) 123-4567',
      website: 'www.communityfoodbank.org',
      hours: 'Mon-Fri 9AM-5PM',
      description: 'Provides free groceries and meals to families in need',
      distance: '0.5 miles',
      status: 'open'
    },
    {
      id: 2,
      name: 'St. Mary\'s Soup Kitchen',
      category: 'soup_kitchen',
      address: '456 Church Ave, Midtown',
      phone: '+1 (555) 234-5678',
      website: 'www.stmarys.org',
      hours: 'Daily 11AM-2PM',
      description: 'Hot meals served daily, no questions asked',
      distance: '1.2 miles',
      status: 'open'
    },
    {
      id: 3,
      name: 'Mobile Food Pantry',
      category: 'mobile',
      address: 'City Park, North Side',
      phone: '+1 (555) 345-6789',
      website: null,
      hours: 'Saturdays 10AM-12PM',
      description: 'Mobile pantry serving fresh produce and essentials',
      distance: '2.1 miles',
      status: 'open'
    },
    {
      id: 4,
      name: 'Salvation Army Center',
      category: 'shelter',
      address: '789 Hope Street, East District',
      phone: '+1 (555) 456-7890',
      website: 'www.salvationarmy.org',
      hours: '24/7',
      description: 'Shelter, meals, and support services',
      distance: '1.8 miles',
      status: 'open'
    },
    {
      id: 5,
      name: 'University Food Pantry',
      category: 'food_bank',
      address: 'Student Union Building, Campus',
      phone: '+1 (555) 567-8901',
      website: 'www.university.edu/foodpantry',
      hours: 'Mon-Thu 12PM-6PM',
      description: 'Free food assistance for students and staff',
      distance: '3.0 miles',
      status: 'closed'
    }
  ];

  const categories = [
    { id: 'all', label: 'All Locations', count: foodSources.length },
    { id: 'food_bank', label: 'Food Banks', count: foodSources.filter(s => s.category === 'food_bank').length },
    { id: 'soup_kitchen', label: 'Soup Kitchens', count: foodSources.filter(s => s.category === 'soup_kitchen').length },
    { id: 'mobile', label: 'Mobile Pantries', count: foodSources.filter(s => s.category === 'mobile').length },
    { id: 'shelter', label: 'Shelters', count: foodSources.filter(s => s.category === 'shelter').length },
  ];

  const getCategoryColor = (category: string) => {
    const colors = {
      food_bank: 'bg-blue-100 text-blue-700',
      soup_kitchen: 'bg-green-100 text-green-700',
      mobile: 'bg-purple-100 text-purple-700',
      shelter: 'bg-orange-100 text-orange-700',
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  const getStatusColor = (status: string) => {
    return status === 'open' 
      ? 'bg-green-100 text-green-700' 
      : 'bg-red-100 text-red-700';
  };

  const filteredSources = foodSources.filter(source => {
    const matchesCategory = selectedCategory === 'all' || source.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      source.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      source.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Food Sources Near You</h1>
        <p className="text-lg text-gray-600">
          Find nearby food banks, soup kitchens, and assistance programs
        </p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name, address, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" className="flex items-center space-x-2">
            <Navigation className="h-4 w-4" />
            <span>Use My Location</span>
          </Button>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="flex items-center space-x-2"
            >
              <span>{category.label}</span>
              <Badge variant="secondary" className="ml-1">
                {category.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {filteredSources.length} locations found
          </h2>
          <div className="text-sm text-gray-500">
            Sorted by distance
          </div>
        </div>

        {filteredSources.length === 0 ? (
          <Card className="text-center p-12">
            <CardContent>
              <div className="space-y-4">
                <MapPin className="h-16 w-16 text-gray-400 mx-auto" />
                <h3 className="text-lg font-semibold text-gray-900">No locations found</h3>
                <p className="text-gray-600">
                  Try adjusting your search criteria or category filters
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredSources.map((source) => (
              <Card key={source.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <CardTitle className="text-lg">{source.name}</CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge className={getCategoryColor(source.category)}>
                          {source.category.replace('_', ' ')}
                        </Badge>
                        <Badge className={getStatusColor(source.status)}>
                          {source.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Navigation className="h-3 w-3" />
                        <span>{source.distance}</span>
                      </div>
                    </div>
                  </div>
                  <CardDescription>{source.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <span>{source.address}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>{source.hours}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Phone className="h-4 w-4" />
                      <span>{source.phone}</span>
                    </div>
                    
                    {source.website && (
                      <div className="flex items-center space-x-2 text-sm text-blue-600">
                        <Globe className="h-4 w-4" />
                        <a href={`https://${source.website}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {source.website}
                        </a>
                      </div>
                    )}
                    
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="flex-1">
                        Get Directions
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        Call Now
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};