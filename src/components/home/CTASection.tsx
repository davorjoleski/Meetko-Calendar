
import React from 'react';
import { Button } from '../ui/button';
import { ArrowRight, Check } from 'lucide-react';

const CTASection = () => {
  const benefits = [
    'Free 14-day trial',
    'No credit card required',
    'Full access to all features',
    'Dedicated support team',
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
          Ready to Transform Your People Development?
        </h2>
        <p className="text-xl text-blue-100 mb-8">
          Join thousands of companies already using MeetKo to track, analyze, 
          and improve their employee development programs.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {benefits.map((benefit, index) => (
            <div key={index} className="flex items-center justify-center space-x-2 text-blue-100">
              <Check className="w-5 h-5" />
              <span className="text-sm font-medium">{benefit}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-3">
            Start Free Trial
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600 text-lg px-8 py-3">
            Schedule Demo
          </Button>
        </div>

        <p className="text-sm text-blue-200 mt-6">
          Already have an account? <a href="/select-user" className="text-white underline hover:no-underline">Sign in here</a>
        </p>
      </div>
    </section>
  );
};

export default CTASection;
