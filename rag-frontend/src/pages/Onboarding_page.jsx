import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, SkipForward } from 'lucide-react';

const OnboardingPage = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Discover Your Heritage",
      description: "Dive deep into the rich tapestry of African traditions, folklore, and indigenous knowledge.",
      icon: "🌍"
    },
    {
      title: "Consult the Ancestors",
      description: "Ask questions and receive answers rooted in deep cultural history and authentic tribal practices.",
      icon: "🔥"
    },
    {
      title: "Join the Community",
      description: "Connect with others, share stories, and preserve the legacy for future generations.",
      icon: "🤝"
    }
  ];

  // Auto-advance timer
  useEffect(() => {
    const timer = setInterval(() => {
      if (currentSlide < slides.length - 1) {
        setCurrentSlide(prev => prev + 1);
      } else {
        // Automatically finish onboarding after last slide timer
        finishOnboarding();
      }
    }, 5000); // 5 seconds per slide

    return () => clearInterval(timer);
  }, [currentSlide]);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      finishOnboarding();
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  const finishOnboarding = () => {
    // Save to localStorage that onboarding is complete
    localStorage.setItem('onboarding_complete', 'true');
    // After email confirmation, user is typically logged in, but might need to log in again depending on Supabase setup
    // Send them to dashboard directly; ProtectedRoute will catch them if they aren't authenticated
    navigate('/dashboard'); 
  };

  return (
    <div className="vh-100 d-flex flex-column position-relative overflow-hidden" style={{ background: '#111827' }}>
      {/* Background with subtle gradient */}
      <div className="position-absolute w-100 h-100" style={{ 
        background: 'radial-gradient(circle at center, rgba(249, 115, 22, 0.15) 0%, rgba(17, 24, 39, 1) 100%)',
        zIndex: 0 
      }} />

      {/* Top Bar with Skip */}
      <div className="w-100 d-flex justify-content-end p-4 position-relative" style={{ zIndex: 10 }}>
        <button 
          onClick={finishOnboarding}
          className="btn text-white-50 d-flex align-items-center gap-2 hover-white"
          style={{ border: 'none', background: 'transparent', transition: 'color 0.3s' }}
          onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
          onMouseOut={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
        >
          Skip <SkipForward size={18} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex align-items-center justify-content-center position-relative" style={{ zIndex: 10 }}>
        <div className="text-center px-4" style={{ maxWidth: '600px' }}>
          <div className="display-1 mb-4" style={{ filter: 'drop-shadow(0 0 20px rgba(249, 115, 22, 0.4))', transition: 'all 0.5s ease' }}>
            {slides[currentSlide].icon}
          </div>
          <h1 className="fw-bold text-white mb-4 display-5" style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
            {slides[currentSlide].title}
          </h1>
          <p className="lead text-white-50 mb-0" style={{ animation: 'fadeIn 0.7s ease-in-out' }}>
            {slides[currentSlide].description}
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="p-5 w-100 d-flex flex-column align-items-center position-relative" style={{ zIndex: 10 }}>
        {/* Progress Indicators */}
        <div className="d-flex gap-2 mb-5">
          {slides.map((_, index) => (
            <div 
              key={index}
              style={{
                width: currentSlide === index ? '30px' : '10px',
                height: '8px',
                borderRadius: '4px',
                background: currentSlide === index ? '#f97316' : 'rgba(255,255,255,0.2)',
                transition: 'all 0.3s ease'
              }}
            />
          ))}
        </div>

        {/* Navigation Arrows */}
        <div className="d-flex gap-4 align-items-center">
          <button 
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="btn rounded-circle d-flex align-items-center justify-content-center text-white"
            style={{ 
              width: '50px', 
              height: '50px',
              background: currentSlide === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.1)',
              opacity: currentSlide === 0 ? 0.5 : 1,
              transition: 'all 0.2s ease'
            }}
          >
            <ChevronLeft size={24} />
          </button>
          
          <button 
            onClick={nextSlide}
            className="btn rounded-circle d-flex align-items-center justify-content-center text-white shadow-lg"
            style={{ 
              width: '60px', 
              height: '60px',
              background: 'linear-gradient(135deg, #f97316, #dc2626)',
              border: 'none',
              transition: 'transform 0.2s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <ChevronRight size={28} />
          </button>
        </div>
      </div>
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </div>
  );
};

export default OnboardingPage;
