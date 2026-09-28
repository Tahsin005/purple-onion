import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Github, Linkedin, Rss } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import BlogList from './components/BlogList';
import BlogPost from './components/BlogPost';
import './styles/global.css';

const AmbientBackground = () => (
  <div style={{
    position: 'fixed', inset: 0, overflow: 'hidden',
    pointerEvents: 'none', zIndex: -1,
  }}>

    <div className="animate-blob" style={{
      position: 'absolute', top: '-10%', left: '-10%',
      width: 'min(60vw, 800px)', height: 'min(60vw, 800px)',
      background: 'hsl(var(--primary) / 0.16)',
      borderRadius: '50%', filter: 'blur(150px)'
    }} />


    <div className="animate-blob" style={{
      position: 'absolute', top: '20%', right: '-10%',
      width: 'min(50vw, 600px)', height: 'min(50vw, 600px)',
      background: 'hsl(var(--accent) / 0.16)',
      borderRadius: '50%', filter: 'blur(140px)', animationDelay: '2s'
    }} />


    <div className="animate-blob" style={{
      position: 'absolute', bottom: '-20%', left: '20%',
      width: 'min(55vw, 700px)', height: 'min(55vw, 700px)',
      background: 'hsl(var(--secondary) / 0.14)',
      borderRadius: '50%', filter: 'blur(160px)', animationDelay: '4s'
    }} />
  </div>
);

const Header = ({ onTitleClick, deferredPrompt, isInstalled, onInstallClick }) => (
  <header style={{
    position: 'sticky', top: 0, zIndex: 50,
    padding: '0 1.5rem',
    background: 'rgba(255, 255, 255, 0.72)',
    backdropFilter: 'blur(50px)',
    WebkitBackdropFilter: 'blur(50px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.85)',
    boxShadow: 'inset 0 -1px 0 rgba(255, 255, 255, 0.5), 0 4px 20px rgba(0, 0, 0, 0.04)',
  }}>
    <div style={{
      maxWidth: '1152px', margin: '0 auto',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: '64px', gap: '1rem'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onTitleClick}
          style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700,
            letterSpacing: '-0.03em', color: 'hsl(var(--foreground))',
            display: 'flex', alignItems: 'center', gap: '0',
          }}
        >
          <span style={{
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>Purple</span>
          <span style={{ color: 'hsl(var(--foreground))' }}>Onion</span>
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
            padding: '0.45rem 1rem', borderRadius: '99px',
            border: '1px solid rgba(255, 255, 255, 0.85)',
            background: 'rgba(255, 255, 255, 0.55)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.03)',
            textDecoration: 'none',
            transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = 'hsl(var(--foreground))';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 1)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = 'inset 0 1px 1px rgba(255, 255, 255, 1), 0 6px 16px rgba(0, 0, 0, 0.06)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = 'hsl(var(--muted-foreground))';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.85)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.55)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.03)';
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
            padding: '0.45rem 1rem', borderRadius: '99px',
            border: '1px solid rgba(255, 255, 255, 0.85)',
            background: 'rgba(255, 255, 255, 0.55)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.03)',
            textDecoration: 'none',
            transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = 'hsl(var(--foreground))';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 1)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = 'inset 0 1px 1px rgba(255, 255, 255, 1), 0 6px 16px rgba(0, 0, 0, 0.06)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = 'hsl(var(--muted-foreground))';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.85)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.55)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.03)';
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
              color: 'hsl(var(--primary))',
              padding: '0.45rem 1rem', borderRadius: '99px',
              border: '1px solid hsl(var(--primary) / 0.3)',
              background: 'hsl(var(--primary) / 0.08)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 10px hsl(var(--primary) / 0.15)',
              cursor: 'pointer',
              transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'hsl(var(--primary) / 0.15)';
              e.currentTarget.style.borderColor = 'hsl(var(--primary) / 0.5)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'hsl(var(--primary) / 0.08)';
              e.currentTarget.style.borderColor = 'hsl(var(--primary) / 0.3)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            {'> ./install.sh'}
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
      padding: '0.35rem 1rem', borderRadius: '99px',
      background: 'rgba(255, 255, 255, 0.65)',
      border: '1px solid rgba(255, 255, 255, 0.85)',
      boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 4px 12px rgba(0, 0, 0, 0.03)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      marginBottom: '1.5rem',
    }}>
      <Rss size={12} style={{ color: 'hsl(var(--primary))' }} />
      <span style={{
        fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 600,
        letterSpacing: '0.15em',
        color: 'hsl(var(--primary))',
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
      <span style={{ color: 'hsl(var(--foreground))' }}>Peeling back </span>
      <span style={{
        background: 'var(--gradient-primary)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}>software</span>
      <br />
      <span style={{ color: 'hsl(var(--foreground) / 0.5)' }}>engineering.</span>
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
    borderTop: '1px solid rgba(255, 255, 255, 0.85)',
    background: 'rgba(255, 255, 255, 0.45)',
    backdropFilter: 'blur(30px)',
    WebkitBackdropFilter: 'blur(30px)',
    padding: '2.5rem 1.5rem',
    textAlign: 'center',
  }}>
    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
      <a
        href="https://github.com/Tahsin005" target="_blank" rel="noopener noreferrer"
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '38px', height: '38px', borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.85)',
          background: 'rgba(255, 255, 255, 0.55)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.03)',
          color: 'hsl(var(--muted-foreground))',
          textDecoration: 'none',
          transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = 'hsl(var(--foreground))';
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 1)';
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = 'inset 0 1px 1px rgba(255, 255, 255, 1), 0 6px 16px rgba(0, 0, 0, 0.06)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = 'hsl(var(--muted-foreground))';
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.55)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.85)';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.03)';
        }}
      >
        <Github size={16} />
      </a>
      <a
        href="https://www.linkedin.com/in/md-tahsin-ferdous/" target="_blank" rel="noopener noreferrer"
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '38px', height: '38px', borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.85)',
          background: 'rgba(255, 255, 255, 0.55)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.03)',
          color: 'hsl(var(--muted-foreground))',
          textDecoration: 'none',
          transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = 'hsl(var(--foreground))';
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 1)';
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = 'inset 0 1px 1px rgba(255, 255, 255, 1), 0 6px 16px rgba(0, 0, 0, 0.06)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = 'hsl(var(--muted-foreground))';
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.55)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.85)';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(0, 0, 0, 0.03)';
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
            background: 'rgba(255, 255, 255, 0.85)',
            color: 'hsl(var(--foreground))',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.95)',
            boxShadow: 'inset 0 1.5px 1px rgba(255, 255, 255, 1), 0 8px 30px rgba(0, 0, 0, 0.08)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.9rem',
            borderRadius: '99px',
            fontWeight: 500,
          }
        }}
      />
      <Helmet>
        <title>PurpleOnion.sh — Engineering Blog</title>
        <meta name="description" content="Peeling back software engineering, one layer at a time." />
      </Helmet>

      <div className="noise-overlay" />
      <AmbientBackground />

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