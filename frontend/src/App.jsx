import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Github, Linkedin, Rss, ArrowRight } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import BlogList from './components/BlogList';
import BlogPost from './components/BlogPost';
import './styles/global.css';

// Ambient background removed for brutalist design

const Header = ({ onTitleClick, deferredPrompt, isInstalled, onInstallClick }) => (
  <header style={{
    position: 'sticky', top: 0, zIndex: 50,
    padding: '0 1.5rem',
    background: 'hsl(var(--card))',
    borderBottom: 'var(--border-width) solid hsl(var(--border))',
  }}>
    <div style={{
      maxWidth: '1152px', margin: '0 auto',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: '64px', gap: '1rem'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
        <button
          onClick={onTitleClick}
          style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700,
            letterSpacing: '-0.03em', color: 'hsl(var(--foreground))',
            display: 'flex', alignItems: 'center', gap: '0',
          }}
        >
          <span style={{ color: 'hsl(var(--primary))' }}>PURPLE</span>
          <span style={{ color: 'hsl(var(--foreground))' }}>ONION</span>
          <span style={{ color: 'hsl(var(--muted-foreground))' }}>.sh</span>
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <a
          href="https://github.com/Tahsin005" target="_blank" rel="noopener noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
            fontFamily: 'var(--font-display)', fontSize: '0.8rem', fontWeight: 500,
            color: 'hsl(var(--muted-foreground))',
            padding: '0.4rem 0.9rem', borderRadius: '99px',
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.03)',
            textDecoration: 'none',
            transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = 'hsl(var(--foreground))';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)';
            e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = 'hsl(var(--muted-foreground))';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
            e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
          }}
        >
          <Github size={14} /> <span className="hide-on-mobile">GitHub</span>
        </a>
        <a
          href="https://www.linkedin.com/in/md-tahsin-ferdous/" target="_blank" rel="noopener noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
            fontFamily: 'var(--font-display)', fontSize: '0.8rem', fontWeight: 500,
            color: 'hsl(var(--muted-foreground))',
            padding: '0.4rem 0.9rem', borderRadius: '99px',
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.03)',
            textDecoration: 'none',
            transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = 'hsl(var(--foreground))';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)';
            e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = 'hsl(var(--muted-foreground))';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
            e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
          }}
        >
          <Linkedin size={14} /> <span className="hide-on-mobile">LinkedIn</span>
        </a>

        {!isInstalled && deferredPrompt && (
          <button
            onClick={onInstallClick}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
              fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600,
              color: 'hsl(var(--foreground))',
              padding: '0.4rem 0.9rem', borderRadius: '0',
              border: 'var(--border-width) solid hsl(var(--border))',
              background: 'hsl(var(--secondary))',
              boxShadow: '2px 2px 0px hsl(var(--border))',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {'INSTALL'}
          </button>
        )}
      </div>
    </div>
  </header>
);

const HeroBanner = () => (
  <div style={{
    padding: '5rem 1.5rem 3rem',
    maxWidth: '1152px', margin: '0 auto',
    animation: 'fadeUp 0.8s cubic-bezier(0.4,0,0.2,1) both',
  }}>
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
      padding: '0.35rem 1rem', borderRadius: '0',
      background: 'hsl(var(--secondary))',
      border: 'var(--border-width) solid hsl(var(--border))',
      boxShadow: '4px 4px 0px hsl(var(--border))',
      marginBottom: '1.5rem',
    }}>
      <Rss size={12} style={{ color: 'hsl(var(--foreground))' }} />
      <span style={{
        fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 800,
        letterSpacing: '0.1em',
        color: 'hsl(var(--foreground))',
      }}>Engineering Blog</span>
    </div>
    <h1 style={{
      fontFamily: 'var(--font-display)',
      fontSize: 'clamp(2.5rem, 7vw, 5rem)',
      fontWeight: 700,
      letterSpacing: '-0.04em',
      lineHeight: 1.1,
      marginBottom: '1.25rem',
    }}>
      <span style={{ color: 'hsl(var(--foreground))' }}>PEELING BACK </span>
      <span style={{ color: 'hsl(var(--primary))', textShadow: '4px 4px 0px hsl(var(--border))' }}>SOFTWARE</span>
      <br />
      <span style={{ color: 'hsl(var(--foreground))' }}>ENGINEERING.</span>
    </h1>
    <p style={{
      fontFamily: 'var(--font-display)', fontSize: 'clamp(1rem, 2vw, 1.2rem)',
      fontWeight: 400, color: 'hsl(var(--muted-foreground))',
      maxWidth: '560px', lineHeight: 1.7,
    }}>
      Raw, unfiltered technical writing — from architecture decisions to debugging at 3am.
    </p>
  </div>
);

const Footer = () => (
  <footer style={{
    marginTop: 'auto',
    borderTop: 'var(--border-width) solid hsl(var(--border))',
    background: 'hsl(var(--card))',
    padding: '2.5rem 1.5rem',
    textAlign: 'center',
  }}>
    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
      <a
        href="https://github.com/Tahsin005" target="_blank" rel="noopener noreferrer"
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '36px', height: '36px', borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(255,255,255,0.03)',
          color: 'hsl(var(--muted-foreground))',
          textDecoration: 'none',
          transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = 'hsl(var(--foreground))';
          e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = 'hsl(var(--muted-foreground))';
          e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
        }}
      >
        <Github size={16} />
      </a>
      <a
        href="https://www.linkedin.com/in/md-tahsin-ferdous/" target="_blank" rel="noopener noreferrer"
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '36px', height: '36px', borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(255,255,255,0.03)',
          color: 'hsl(var(--muted-foreground))',
          textDecoration: 'none',
          transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = 'hsl(var(--foreground))';
          e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = 'hsl(var(--muted-foreground))';
          e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
        }}
      >
        <Linkedin size={16} />
      </a>
    </div>
    <p style={{
      fontFamily: 'var(--font-display)', fontSize: '0.8rem', fontWeight: 500,
      color: 'hsl(var(--muted-foreground))', letterSpacing: '0.04em',
    }}>
      © {new Date().getFullYear()} PurpleOnion.sh &nbsp;·&nbsp; Built with ✦ &amp; Discord
    </p>
  </footer>
);

const BlogListPage = () => {
  const navigate = useNavigate();
  const handlePostClick = (slug) => navigate(`/post/${slug}`);
  return (
    <>
      <HeroBanner />
      <BlogList onPostClick={handlePostClick} />
    </>
  );
};

const BlogPostPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const handleBackToList = () => navigate('/');
  return <BlogPost slug={slug} onBack={handleBackToList} />;
};

const App = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) setIsInstalled(true);
    const handleBeforeInstallPrompt = (e) => { e.preventDefault(); setDeferredPrompt(e); };
    const handleAppInstalled = () => { setIsInstalled(true); setDeferredPrompt(null); };
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setDeferredPrompt(null);
  };

  return (
    <BrowserRouter>
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgba(25, 25, 25, 0.95)',
            color: '#fff',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.1)',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.9rem'
          }
        }}
      />
      <Helmet>
        <title>PurpleOnion.sh — Engineering Blog</title>
        <meta name="description" content="Peeling back software engineering, one layer at a time." />
      </Helmet>


      <div className="app-container">
        {!isOnline && (
          <div className="offline-banner">
            <span className="offline-icon">📡</span>
            <span>You're offline. Please connect to the internet.</span>
          </div>
        )}

        <Header
          onTitleClick={() => window.location.href = '/'}
          deferredPrompt={deferredPrompt}
          isInstalled={isInstalled}
          onInstallClick={handleInstallClick}
        />

        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<BlogListPage />} />
            <Route path="/post/:slug" element={<BlogPostPage />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;