import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Github, Linkedin, WifiOff } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import BlogList from './components/BlogList';
import BlogPost from './components/BlogPost';
import './styles/global.css';

const Header = ({ onTitleClick, deferredPrompt, isInstalled, onInstallClick }) => (
  <header className="site-header">
    <div className="site-header-inner">
      <button onClick={onTitleClick} className="site-logo" aria-label="PurpleOnion.sh home">
        <span className="site-logo-accent">Purple</span>
        <span>Onion</span>
        <span className="site-logo-ext">.sh</span>
      </button>

      <nav className="site-nav" aria-label="Primary links">
        <a
          href="https://github.com/Tahsin005"
          target="_blank"
          rel="noopener noreferrer"
          className="header-link"
        >
          <Github size={16} aria-hidden="true" />
          <span className="hide-on-mobile">GitHub</span>
        </a>
        <a
          href="https://www.linkedin.com/in/md-tahsin-ferdous/"
          target="_blank"
          rel="noopener noreferrer"
          className="header-link"
        >
          <Linkedin size={16} aria-hidden="true" />
          <span className="hide-on-mobile">LinkedIn</span>
        </a>

        {!isInstalled && deferredPrompt && (
          <button onClick={onInstallClick} className="header-install-btn">
            {'> ./install.sh'}
          </button>
        )}
      </nav>
    </div>
  </header>
);

const HeroBanner = () => (
  <section className="hero-banner">
    <span className="hero-eyebrow">Engineering Blog</span>
    <h1 className="hero-title">
      Peeling back software{' '}
      <span className="hero-title-muted">engineering.</span>
    </h1>
    <p className="hero-subtitle">
      Raw, unfiltered technical writing — from architecture decisions to debugging at 3am.
    </p>
  </section>
);

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-links">
      <a
        href="https://github.com/Tahsin005"
        target="_blank"
        rel="noopener noreferrer"
        className="footer-icon-link"
        aria-label="GitHub"
      >
        <Github size={18} aria-hidden="true" />
      </a>
      <a
        href="https://www.linkedin.com/in/md-tahsin-ferdous/"
        target="_blank"
        rel="noopener noreferrer"
        className="footer-icon-link"
        aria-label="LinkedIn"
      >
        <Linkedin size={18} aria-hidden="true" />
      </a>
    </div>
    <p className="footer-copy">
      © {new Date().getFullYear()} PurpleOnion.sh · Powered by Discord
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

const AppShell = ({ deferredPrompt, isInstalled, isOnline, onInstallClick }) => {
  const navigate = useNavigate();

  return (
    <div className="app-container">
      {!isOnline && (
        <div className="offline-banner" role="status">
          <WifiOff size={15} aria-hidden="true" />
          <span>You&apos;re offline. Please connect to the internet.</span>
        </div>
      )}

      <Header
        onTitleClick={() => navigate('/')}
        deferredPrompt={deferredPrompt}
        isInstalled={isInstalled}
        onInstallClick={onInstallClick}
      />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<BlogListPage />} />
          <Route path="/post/:slug" element={<BlogPostPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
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
            background: 'hsl(var(--card))',
            color: 'hsl(var(--foreground))',
            border: '1px solid hsl(var(--border))',
            boxShadow: 'var(--shadow-md)',
            fontFamily: 'var(--font-body)',
            fontSize: 'var(--text-p-sm-size)',
            borderRadius: 'var(--radius)',
            fontWeight: 500,
          }
        }}
      />
      <Helmet>
        <title>PurpleOnion.sh — Engineering Blog</title>
        <meta name="description" content="Peeling back software engineering, one layer at a time." />
      </Helmet>

      <AppShell
        deferredPrompt={deferredPrompt}
        isInstalled={isInstalled}
        isOnline={isOnline}
        onInstallClick={handleInstallClick}
      />
    </BrowserRouter>
  );
};

export default App;
