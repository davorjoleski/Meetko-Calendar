
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Users, Calendar, BarChart3, Heart, Shield, Zap } from 'lucide-react';

const FeaturesSection = () => {
  const features = [
    {
      icon: Calendar,
      title: 'Smart Meeting Tracking',
      description: 'Track and analyze all your 1:1 meetings, team meetings, and development sessions in one place.',
    },
    {
      icon: Users,
      title: 'Employee Development',
      description: 'Monitor employee growth, career progression, and development investments across your organization.',
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      description: 'Get detailed insights into meeting effectiveness, employee engagement, and development ROI.',
    },
    {
      icon: Heart,
      title: 'Wellness Monitoring',
      description: 'Track employee mood, satisfaction, and wellbeing to create a healthier workplace culture.',
    },
    {
      icon: Shield,
      title: 'Secure & Compliant',
      description: 'Enterprise-grade security with GDPR compliance to protect sensitive employee data.',
    },
    {
      icon: Zap,
      title: 'Real-time Updates',
      description: 'Stay updated with real-time notifications and automated reporting for better decision making.',
    },
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Everything You Need for People Development
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From tracking individual meetings to analyzing organization-wide development trends, 
            MeetKo provides comprehensive tools for modern HR teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-xl font-semibold">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600 text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
