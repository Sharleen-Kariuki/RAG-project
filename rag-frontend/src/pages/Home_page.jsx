import { useNavigate } from 'react-router-dom';
import { ArrowRight, Globe, MessageCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Home() {
  const navigate = useNavigate();
  const [cultureCount, setCultureCount] = useState(0);
  const [languageCount, setLanguageCount] = useState(0);

  useEffect(() => {
    // Counter animation for cultures (0 to 3)
    const cultureInterval = setInterval(() => {
      setCultureCount(prev => {
        if (prev < 3) return prev + 1;
        clearInterval(cultureInterval);
        return prev;
      });
    }, 300);

    // Counter animation for languages (0 to 10)
    const languageInterval = setInterval(() => {
      setLanguageCount(prev => {
        if (prev < 10) return prev + 1;
        clearInterval(languageInterval);
        return prev;
      });
    }, 150);

    return () => {
      clearInterval(cultureInterval);
      clearInterval(languageInterval);
    };
  }, []);

  return (
    <div className="position-relative">
      {/* Fixed Background Image */}
      <div 
        className="position-fixed top-0 start-0 w-100 h-100"
        style={{ 
          backgroundImage: 'url("/assets/sunset.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
          zIndex: -2
        }}
      />
      
      {/* Fixed Dark overlay */}
      <div 
        className="position-fixed top-0 start-0 w-100 h-100"
        style={{ 
          backgroundColor: 'rgba(0,0,0,0.4)',
          zIndex: -1
        }}
      />
      
           {/* Fixed Glassmorphism Navbar */}
           <nav 
        className="navbar position-fixed top-0 w-100" 
        style={{ 
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          zIndex: 1000
        }}
      >
        <div className="container-fluid px-4">
          <div className="d-flex justify-content-between align-items-center w-100">
            {/* Logo */}
            <div 
              className="navbar-brand fw-bold fs-4 text-white"
              style={{ 
                letterSpacing: '2px',
                textShadow: '0 2px 4px rgba(0,0,0,0.3)'
              }}
            >
              CAPSULE
            </div>
            
                        {/* Navigation Links */}
                        <div className="d-flex align-items-center gap-4">
              <a 
                href="#why-us" 
                className="nav-link text-white fw-semibold position-relative"
                style={{ 
                  textDecoration: 'none',
                  transition: 'all 0.3s ease',
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                  padding: '8px 16px',
                  borderRadius: '20px'
                }}
                onMouseOver={(e) => {
                  e.target.style.color = '#f97316';
                  e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.color = 'white';
                  e.target.style.background = 'transparent';
                  e.target.style.transform = 'translateY(0px)';
                }}
              >
                Why Us
              </a>
              <a 
                href="#mission" 
                className="nav-link text-white fw-semibold position-relative"
                style={{ 
                  textDecoration: 'none',
                  transition: 'all 0.3s ease',
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                  padding: '8px 16px',
                  borderRadius: '20px'
                }}
                onMouseOver={(e) => {
                  e.target.style.color = '#f97316';
                  e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.color = 'white';
                  e.target.style.background = 'transparent';
                  e.target.style.transform = 'translateY(0px)';
                }}
              >
                Our Mission
              </a>
              <a 
                href="#policy" 
                className="nav-link text-white fw-semibold position-relative"
                style={{ 
                  textDecoration: 'none',
                  transition: 'all 0.3s ease',
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                  padding: '8px 16px',
                  borderRadius: '20px'
                }}
                onMouseOver={(e) => {
                  e.target.style.color = '#f97316';
                  e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.color = 'white';
                  e.target.style.background = 'transparent';
                  e.target.style.transform = 'translateY(0px)';
                }}
              >
                Policy
              </a>
              
              {/* Login/Signup Buttons & admin page*/}
              
              <div className="d-flex gap-3">
              <button 
                  onClick={() => navigate("/admin")}
                  className="btn btn-outline-light px-4 py-2 rounded-pill fw-semibold"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(5px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                    e.target.style.transform = 'translateY(-1px)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.target.style.transform = 'translateY(0px)';
                  }}
                >
                  Admin
                </button>
                <button 
                  onClick={() => navigate("/login")}
                  className="btn btn-outline-light px-4 py-2 rounded-pill fw-semibold"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(5px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                    e.target.style.transform = 'translateY(-1px)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.target.style.transform = 'translateY(0px)';
                  }}
                >
                  Login
                </button>
                <button 
                  onClick={() => navigate("/signup")}
                  className="btn px-4 py-2 rounded-pill fw-semibold text-white"
                  style={{
                    background: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)',
                    border: 'none',
                    boxShadow: '0 4px 15px rgba(249, 115, 22, 0.4)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(249, 115, 22, 0.6)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = 'translateY(0px)';
                    e.target.style.boxShadow = '0 4px 15px rgba(249, 115, 22, 0.4)';
                  }}
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Scrollable Content */}
      <div className="position-relative" style={{ zIndex: 10 }}>
        {/* Hero Section */}
        <div className="d-flex align-items-center justify-content-center vh-100">
          <div className="container text-center">
            <div className="row justify-content-center">
              <div className="col-lg-8">
                {/* Main Heading */}
                <h1 
                  className="display-2 fw-bold text-white mb-4"
                  style={{ 
                    textShadow: '0 4px 8px rgba(0,0,0,0.5)',
                    lineHeight: '1.2'
                  }}
                >
                  Discover Kenya's Cultural Magic
                </h1>
                
                {/* Subheading */}
                <p 
                  className="lead fs-4 text-white mb-5"
                  style={{ 
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                    opacity: '0.9'
                  }}
                >
                  Explore 40+ diverse cultures, traditions, languages, and customs through intelligent AI conversations.
                </p>
                
                {/* CTA Button */}
                <button
                  onClick={() => navigate("/chat")}
                  className="btn btn-lg px-5 py-3 rounded-pill fw-semibold shadow-lg d-flex align-items-center gap-3 mx-auto mb-5"
                  style={{ 
                    background: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)',
                    border: 'none',
                    color: 'white',
                    fontSize: '1.2rem',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                  onMouseOut={(e) => e.target.style.transform = 'translateY(0px)'}
                >
                  Start Exploring
                  <ArrowRight className="ms-2" size={24} />
                </button>
              </div>
            </div>
          </div>
        </div>

                

        {/* Why Choose Culture AI Section */}
        <div id="why-us"className="py-5" style={{ background: 'rgba(0,0,0,0.8)' }}>
          <div className="container">
            <div className="row justify-content-center text-center mb-5">
              <div className="col-lg-8">
                <h2 className="display-4 fw-bold text-white mb-4">
                  Why Choose Culture AI?
                </h2>
                <p className="lead text-white opacity-75 fs-5">
                  Your intelligent companion for exploring Kenya's rich cultural tapestry.
                </p>
              </div>
            </div>

            {/* Feature Cards */}
            <div className="row g-4">
              <div className="col-md-4">
                <div 
                  className="p-5 rounded-4 text-white h-100 text-center"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.transform = 'translateY(-10px)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = 'translateY(0px)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                  }}
                >
                  <Globe className="mb-4 mx-auto d-block" size={60} />
                  <p className="opacity-75 mb-0">
                    Explore diverse cultural traditions from the Kikuyu community. 
                    Learn about customs, ceremonies, and cultural practices that define our heritage.
                  </p>
                </div>
              </div>
              <div className="col-md-4">
                <div 
                  className="p-5 rounded-4 text-white h-100 text-center"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.transform = 'translateY(-10px)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = 'translateY(0px)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                  }}
                >
                  <MessageCircle className="mb-4 mx-auto d-block" size={60} />
                  <p className="opacity-75 mb-0">
                    Have a conversation with our system and get to learn more about your identity and where your cultural heritage.
                  </p>
                </div>
              </div>
              <div className="col-md-4">
                <div 
                  className="p-5 rounded-4 text-white h-100 text-center"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.transform = 'translateY(-10px)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = 'translateY(0px)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                  }}
                >
                  <Clock className="mb-4 mx-auto d-block" size={60} />
                  <p className="opacity-75 mb-0">
                    Access cultural knowledge anytime anywhere. 
                    We are always ready to share insights and answer your questions.
                  </p>
                </div>
              </div>
            </div>
          </div>
          </div>

{/* Our Mission Section */}
<div id="mission" className="py-5 px-4 min-vh-100 d-flex align-items-center">
          <div className="container">
            <div 
              className="p-5 rounded-4 shadow-lg"
              style={{ 
                background: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
              }}
            >
              <div className="row justify-content-center text-center">
                <div className="col-lg-8">
                  <h2 className="display-4 fw-bold text-white mb-4">
                    Our Mission
                  </h2>
                  <p className="lead text-white fs-4 lh-base" style={{ opacity: '0.95' }}>
                    Bridging generations and communities by making Kenya's cultural knowledge accessible to everyone. 
                    Honoring heritage while embracing technology, ensuring ancestral wisdom continues to inspire 
                    future generations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Important Notice Section */}
        <div id="policy" className="py-5 px-4 min-vh-100 d-flex align-items-center">
          <div className="container">
            <div 
              className="p-5 rounded-4 shadow-lg"
              style={{ 
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(15px)',
                WebkitBackdropFilter: 'blur(15px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
              }}
            >
              <div className="row justify-content-center">
                <div className="col-lg-10">
                  <h2 className="display-5 fw-bold text-white mb-4 text-center">
                    Important Notice
                  </h2>
                  <p className="fs-5 text-white text-center mb-5" style={{ opacity: '0.9' }}>
                    Please read before using Culture AI
                  </p>
                  
                  <div className="row g-4">
                    <div className="col-md-6">
                      <div 
                        className="p-4 rounded-3 h-100"
                        style={{
                          background: 'rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(255, 255, 255, 0.15)'
                        }}
                      >
                        <h5 className="fw-bold text-white mb-3" style={{ text: '#f97316' }}>AI Limitations</h5>
                        <p className="text-white mb-0" style={{ opacity: '0.85' }}>
                          Culture AI uses artificial intelligence to provide information about Kenyan cultures. 
                          While we strive for accuracy, AI responses may contain errors or biases.
                        </p>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div 
                        className="p-4 rounded-3 h-100"
                        style={{
                          background: 'rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(255, 255, 255, 0.15)'
                        }}
                      >
                        <h5 className="fw-bold text-white mb-3" style={{ color: '#f97316' }}>Verify Important Information</h5>
                        <p className="text-white mb-0" style={{ opacity: '0.85' }}>
                          Always verify critical cultural information with community others. 
                          Use our community forum to validate and discuss.
                        </p>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div 
                        className="p-4 rounded-3 h-100"
                        style={{
                          background: 'rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(255, 255, 255, 0.15)'
                        }}
                      >
                        <h5 className="fw-bold text-white mb-3" style={{ color: '#f97316' }}>Cultural Respect</h5>
                        <p className="text-white mb-0" style={{ opacity: '0.85' }}>
                          We're committed to representing all cultures with dignity. 
                          Report any inaccurate or insensitive content through our community platform.
                        </p>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div 
                        className="p-4 rounded-3 h-100"
                        style={{
                          background: 'rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(255, 255, 255, 0.15)'
                        }}
                      >
                        <h5 className="fw-bold text-white mb-3" style={{ color: '#f97316' }}>Privacy</h5>
                        <p className="text-white mb-0" style={{ opacity: '0.85' }}>
                          We collect conversation data to improve our AI models. 
                          Your privacy matters—we handle all data responsibly and securely.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    {/* Footer */}
    <footer 
          className="py-4 text-center"
          style={{
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <div className="container">
            <p className="text-white mb-0" style={{ opacity: '0.8' }}>
              © 2026 Culture AI. Preserving Kenya's heritage for future generations.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}