import FeaturesSection from '@/components/home/FeatureSection';
import GallerySection from '@/components/home/GallerySection';
import Hero from '@/components/home/Hero';
import NewsletterSection from '@/components/home/NewsletterSection';
import UpcomingEventsSection from '@/components/home/UpcomingEventsSection';
import React from 'react';

const HomePage = () => {
  return (
    <div>
      <Hero />
      <FeaturesSection />
      <UpcomingEventsSection />
      <GallerySection />
      <NewsletterSection />
    </div>
  );
};

export default HomePage;