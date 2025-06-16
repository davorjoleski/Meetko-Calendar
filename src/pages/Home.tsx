
import React from 'react';
import HomeHeader from '../components/home/HomeHeader';
import HeroSection from '../components/home/HeroSection';
import FeaturesSection from '../components/home/FeaturesSection';
import CTASection from '../components/home/CTASection';

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <HomeHeader />
      <HeroSection />
      <FeaturesSection />
      <CTASection />
    </div>
  );
};

export default Home;
