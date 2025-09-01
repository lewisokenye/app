import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, DollarSign, MapPin, Users, TrendingUp, Award } from 'lucide-react';

interface DashboardProps {
  onPageChange: (page: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onPageChange }) => {
  const { user } = useAuth();

  const stats = [
    { title: 'Food Donations', value: '12', icon: Heart, color: 'text-green-600' },
    { title: 'Money Donated', value: '$245', icon: DollarSign, color: 'text-blue-600' },
    { title: 'People Helped', value: '38', icon: Users, color: 'text-purple-600' },
    { title: 'Impact Score', value: '85', icon: TrendingUp, color: 'text-orange-600' },
  ];

  const quickActions = [
    {
      title: 'Donate Food',
      description: 'Share surplus food with those in need',
      icon: Heart,
      action: () => onPageChange('donations'),
      color: 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800'
    },
    {
      title: 'Donate Money',
      description: 'Make a financial contribution',
      icon: DollarSign,
      action: () => onPageChange('payment'),
      color: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800'
    },
    {
      title: 'Find Food Sources',
      description: 'Locate nearby food assistance',
      icon: MapPin,
      action: () => onPageChange('locations'),
      color: 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-800'
    }
  ];

  const recentActivity = [
    { action: 'Donated 5kg rice', time: '2 hours ago', type: 'food' },
    { action: 'Contributed $25', time: '1 day ago', type: 'money' },
    { action: 'Claimed bread donation', time: '3 days ago', type: 'claim' },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Welcome Section */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.fullname || user?.username}! 👋
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Thank you for being part of the fight against hunger
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow dark:bg-gray-800 dark:border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 dark:text-white">
            <Award className="h-5 w-5" />
            <span>Quick Actions</span>
          </CardTitle>
          <CardDescription className="dark:text-gray-400">
            Make an impact with just a few clicks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Button
                  key={index}
                  variant="outline"
                  className={`h-auto p-6 flex flex-col items-center space-y-3 ${action.color}`}
                  onClick={action.action}
                >
                  <Icon className="h-8 w-8" />
                  <div className="text-center">
                    <div className="font-semibold">{action.title}</div>
                    <div className="text-sm opacity-80">{action.description}</div>
                  </div>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white">Recent Activity</CardTitle>
            <CardDescription className="dark:text-gray-400">Your latest contributions and actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'food' ? 'bg-green-500' : 
                    activity.type === 'money' ? 'bg-blue-500' : 'bg-purple-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.action}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white">Community Impact</CardTitle>
            <CardDescription className="dark:text-gray-400">See how our community is making a difference</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg">
                <div className="text-3xl font-bold text-green-600">1,247</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Meals provided this month</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">$12,450</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total donations raised</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};