import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function InstallAppToast() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIos, setIsIos] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    const isInstalled = localStorage.getItem('pwa_installed') === 'true';
    const dismissed = sessionStorage.getItem('pwa_install_toast_dismissed');
    if (isStandalone || isInstalled || dismissed) return;

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDevice);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.__deferredInstallPrompt = e;
      setDeferredPrompt(e);
      setVisible(true);
    };

    const handleEarlyPrompt = () => {
      if (window.__deferredInstallPrompt) {
        setDeferredPrompt(window.__deferredInstallPrompt);
        setVisible(true);
      }
    };

    if (window.__deferredInstallPrompt) {
      setDeferredPrompt(window.__deferredInstallPrompt);
      setVisible(true);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('pwa-install-available', handleEarlyPrompt);

    let iosTimer;
    if (iosDevice) {
      iosTimer = setTimeout(() => setVisible(true), 1200);
    }

    const handleAppInstalled = () => {
      localStorage.setItem('pwa_installed', 'true');
      window.__deferredInstallPrompt = null;
      setVisible(false);
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('pwa-install-available', handleEarlyPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (iosTimer) clearTimeout(iosTimer);
    };
  }, []);

  const handleInstall = async () => {
    const promptEvent = deferredPrompt || window.__deferredInstallPrompt;
    if (!promptEvent) return;
    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      localStorage.setItem('pwa_installed', 'true');
      setVisible(false);
    }
    window.__deferredInstallPrompt = null;
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    sessionStorage.setItem('pwa_install_toast_dismissed', 'true');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '76px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1100,
        width: 'calc(100% - 24px)',
        maxWidth: '390px',
        background: '#17283D',
        color: '#ffffff',
        borderRadius: '16px',
        padding: '10px 12px',
        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.28)',
        border: '1px solid rgba(197, 164, 93, 0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <img
          src="/Poonam Stainless Steel Logo.png"
          alt="App Badge"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            objectFit: 'cover',
            flexShrink: 0,
            border: '1px solid rgba(255,255,255,0.15)',
          }}
        />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, lineHeight: 1.2 }}>
            Install App
          </div>
          <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.25 }}>
            {isIos && !deferredPrompt
              ? 'Tap Share → Add to Home Screen'
              : 'Quick access from your home screen'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            style={{
              background: '#C5A45D',
              color: '#0D1D30',
              border: 'none',
              borderRadius: '999px',
              padding: '6px 13px',
              fontSize: '0.73rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Install
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'rgba(255,255,255,0.7)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
