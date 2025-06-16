import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { ArrowRight, Users, Calendar, BarChart3, Heart, Target, Clock } from 'lucide-react';

const HeroSection = () => {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    generateImage();
  }, []);

  const generateImage = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: 'A group of young diverse emo people in a modern office setting, having a fun and engaging meeting around a table with laptops and coffee. They have colorful hair (purple, blue, pink), wearing casual stylish clothes with band t-shirts and hoodies. The scene should be bright and energetic with yellow accents in the background, modern lighting, and a collaborative atmosphere. The people should be smiling and engaged, breaking the stereotype of boring meetings. Modern office interior with plants and colorful decorations.'
        }),
      });
      
      const data = await response.json();
      if (data.image) {
        setGeneratedImage(`data:image/png;base64,${data.image}`);
      }
    } catch (error) {
      console.error('Failed to generate image:', error);
      // Fallback to a placeholder from Unsplash
      setGeneratedImage('https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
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
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-yellow-100 to-yellow-200 p-8">
              {isGenerating ? (
                <div className="flex items-center justify-center h-80 bg-gray-100 rounded-lg">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <img 
                  src={generatedImage || 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop'} 
                  alt="Young people having engaging meetings" 
                  className="w-full h-80 object-cover rounded-lg"
                />
              )}
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    "Meetings can be cool again!"
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Transform your team's meeting culture with MeetKo
                  </p>
                </div>
              </div>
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
