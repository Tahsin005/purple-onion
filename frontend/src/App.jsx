import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Github, Linkedin } from 'lucide-react';
import BlogList from './components/BlogList';
import BlogPost from './components/BlogPost';
import './styles/global.css';

const BlogListPage = () => {
  const navigate = useNavigate();

  const handlePostClick = (slug) => {
    navigate(`/post/${slug}`);
  };

  return <BlogList onPostClick={handlePostClick} />;
};

const BlogPostPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const handleBackToList = () => {
    navigate('/');
  };

  return <BlogPost slug={slug} onBack={handleBackToList} />;
};

const App = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const SocialLinks = () => (
    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', justifyContent: 'center' }}>
      <a
        href="https://github.com/Tahsin005"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: 'var(--text-secondary)' }}
        className="social-link"
        aria-label="GitHub"
      >
        <Github size={20} />
      </a>
      <a
        href="https://www.linkedin.com/in/md-tahsin-ferdous/"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: 'var(--text-secondary)' }}
        className="social-link"
        aria-label="LinkedIn"
      >
        <Linkedin size={20} />
      </a>
    </div>
  );

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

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

    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  return (
    <BrowserRouter>
      <div className="noise-overlay"></div>

      <div className="app-container">
        {!isOnline && (
          <div className="offline-banner">
            <span className="offline-icon">📡</span>
            <span>You're offline. Please connect to the internet.</span>
          </div>
        )}

        <header className="blog-header">
          <div className="header-content">
            <div className="header-left">
              <h1
                className="site-title"
                onClick={() => window.location.href = '/'}
              >
                <span>Purple</span>Onion.sh
              </h1>
            </div>
            <div>
              
            </div>
            {!isInstalled && deferredPrompt && (
              <button
              onClick={handleInstallClick}
              className="btn btn-primary install-btn"
              >
                <span>&gt; ./install.sh</span>
              </button>
            )}
          </div>
          <div className="header-content">
            <div className="header-left">
              <p className="site-tagline">[root@engine]:/var/log/development$ _</p>
            </div>
          </div>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<BlogListPage />} />
            <Route path="/post/:slug" element={<BlogPostPage />} />
          </Routes>
        </main>

        <footer className="blog-footer">
          <SocialLinks />
          <p style={{ letterSpacing: '0.05em', opacity: 0.6 }}>
            © {new Date().getFullYear()} PurpleOnion.sh &nbsp;·&nbsp; Built with ✦ &amp; Discord
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
};

export default App;