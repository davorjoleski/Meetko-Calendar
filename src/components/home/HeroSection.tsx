
import React from 'react';
import { Button } from '../ui/button';
import { ArrowRight, Users, Calendar, BarChart3, Heart, Target, Clock } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Save Hours with Our
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Acclaimed MeetKo Software
            </span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Advanced meeting tracking software that grows to become your single point of truth 
            about People Development events that your company invests into each Employee.
          </p>

          <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
            Start Free Trial
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-6 gap-8 items-center justify-center">
            <div className="flex flex-col items-center space-y-2 text-gray-500">
              <BarChart3 className="w-8 h-8" />
              <span className="text-sm font-medium">Overview</span>
            </div>
            <div className="flex flex-col items-center space-y-2 text-gray-500">
              <Target className="w-8 h-8" />
              <span className="text-sm font-medium">Performance</span>
            </div>
            <div className="flex flex-col items-center space-y-2 text-gray-500">
              <Calendar className="w-8 h-8" />
              <span className="text-sm font-medium">Task</span>
            </div>
            <div className="flex flex-col items-center space-y-2 text-gray-500">
              <Users className="w-8 h-8" />
              <span className="text-sm font-medium">Employee List</span>
            </div>
            <div className="flex flex-col items-center space-y-2 text-gray-500">
              <Clock className="w-8 h-8" />
              <span className="text-sm font-medium">Payroll</span>
            </div>
            <div className="flex flex-col items-center space-y-2 text-gray-500">
              <Heart className="w-8 h-8" />
              <span className="text-sm font-medium">Invoice</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
