import React from 'react';
import { Button } from '../ui/button';
import { ArrowRight, Users, Calendar, BarChart3, Clock, Headphones, MessageSquare, Target, Heart } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="text-left">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Meetings can be cool again!
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                with MeetKo Software
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl">
              Advanced meeting tracking software that grows to become your single point of truth 
              about People Development events that your company invests into each Employee.
            </p>

            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
              Start Free Trial
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>

          <div className="relative">
            {/* Main person image */}
            <div className="relative z-10 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-3xl p-8 shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=300&fit=crop" 
                alt="Person in online meeting with headset" 
                className="w-full h-80 object-cover rounded-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl" />
            </div>

            {/* Floating UI Cards */}
            {/* Schedule Card */}
            <div className="absolute -top-4 -left-8 bg-white rounded-2xl shadow-xl p-4 z-20 transform rotate-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Weekly 1:1</h3>
                  <p className="text-sm text-gray-500">with Sarah Johnson</p>
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-400">Today 3:00 PM</div>
            </div>

            {/* Progress Card */}
            <div className="absolute -top-8 -right-12 bg-white rounded-2xl shadow-xl p-4 z-20 transform -rotate-2">
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-8 h-8 text-green-500" />
                <div>
                  <div className="text-sm font-semibold text-gray-900">Progress</div>
                  <div className="text-xs text-gray-500">85% Complete</div>
                </div>
              </div>
              <div className="mt-2 bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full w-4/5"></div>
              </div>
            </div>

            {/* Meeting Status Card */}
            <div className="absolute top-1/2 -left-16 bg-white rounded-2xl shadow-xl p-4 z-20 transform rotate-2">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900">In Meeting</span>
              </div>
              <div className="flex items-center mt-2 space-x-1">
                <Headphones className="w-4 h-4 text-gray-500" />
                <span className="text-xs text-gray-500">Audio On</span>
              </div>
            </div>

            {/* Team Members Card */}
            <div className="absolute bottom-4 -right-8 bg-white rounded-2xl shadow-xl p-4 z-20 transform -rotate-1">
              <div className="flex items-center space-x-2 mb-2">
                <Users className="w-5 h-5 text-purple-500" />
                <span className="text-sm font-semibold text-gray-900">Team</span>
              </div>
              <div className="flex -space-x-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center text-xs text-white font-medium">JS</div>
                <div className="w-8 h-8 bg-purple-500 rounded-full border-2 border-white flex items-center justify-center text-xs text-white font-medium">MK</div>
                <div className="w-8 h-8 bg-green-500 rounded-full border-2 border-white flex items-center justify-center text-xs text-white font-medium">AL</div>
                <div className="w-8 h-8 bg-yellow-500 rounded-full border-2 border-white flex items-center justify-center text-xs text-gray-800 font-medium">+3</div>
              </div>
            </div>

            {/* Notes Card */}
            <div className="absolute bottom-16 -left-6 bg-white rounded-2xl shadow-xl p-3 z-20 transform rotate-1">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-yellow-500" />
                <span className="text-xs font-medium text-gray-900">Quick Notes</span>
              </div>
              <div className="mt-1 text-xs text-gray-500">Action items from today...</div>
            </div>

            {/* Time Tracking Card */}
            <div className="absolute top-1/3 -right-6 bg-white rounded-2xl shadow-xl p-3 z-20 transform rotate-3">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-medium text-gray-900">25 min</span>
              </div>
              <div className="text-xs text-gray-500">Meeting time</div>
            </div>
          </div>
        </div>

        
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
    </section>
  );
};

export default HeroSection;
