import { useEffect, useRef, useState } from 'react';
import AlertLevelsSection from './components/AlertLevelsSection';
import ApkDownloadModal from './components/ApkDownloadModal';
import BottomCtaAndFooter from './components/BottomCtaAndFooter';
import DifferenceSection from './components/DifferenceSection';
import FaqSection from './components/FaqSection';
import FieldShowcase from './components/FieldShowcase';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import HowItWorksSection from './components/HowItWorksSection';
import LanguageShowcase from './components/LanguageShowcase';
import ScrollVelocityBand from './components/ScrollVelocityBand';
import ShapeGridBackground from './components/ShapeGridBackground';
import TelemetryWall from './components/TelemetryWall';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleConfirmInstall = () => {
    setApkModalOpen(false);
    setShowToast(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  return (
    <>
      <ShapeGridBackground isDark={isDark} />

      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onDownloadApk={handleConfirmInstall}
      />

      <main id="top" className="relative z-10">
        <HeroSection onDownloadApk={handleConfirmInstall} />
        <ScrollVelocityBand />
        <DifferenceSection />
        <HowItWorksSection />
        <TelemetryWall />
        <FieldShowcase />
        <LanguageShowcase />
        <AlertLevelsSection />
        <FaqSection />
        <BottomCtaAndFooter onDownloadApk={handleConfirmInstall} />
      </main>

      <ApkDownloadModal
        isOpen={apkModalOpen}
        showToast={showToast}
        onClose={() => setApkModalOpen(false)}
        onConfirmInstall={handleConfirmInstall}
      />
    </>
  );
}
