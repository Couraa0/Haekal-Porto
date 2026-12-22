import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Download, Menu, Sparkles, X } from 'lucide-react';
import { SiteProfile } from '../../types/database';
import { FinanceBrandMark } from './FinanceVisuals';

interface NavbarProps {
  profile: SiteProfile;
  hasSkills: boolean;
  hasExperienceOrEdu: boolean;
  hasProjects: boolean;
  hasCertifications: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  hasSkills,
  hasExperienceOrEdu,
  hasProjects,
  hasCertifications,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const navItems = useMemo(
    () =>
      [
        { id: 'about', label: 'Tentang', href: '#about', show: true },
        { id: 'skills', label: 'Skills', href: '#skills', show: hasSkills },
        { id: 'experience', label: 'Karier', href: '#experience', show: hasExperienceOrEdu },
        { id: 'projects', label: 'Karya', href: '#projects', show: hasProjects },
        { id: 'certifications', label: 'Lisensi', href: '#certifications', show: hasCertifications },
        { id: 'contact', label: 'Kontak', href: '#contact', show: true },
      ].filter((item) => item.show),
    [hasSkills, hasExperienceOrEdu, hasProjects, hasCertifications]
  );

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);

      const offset = 160;
      let current = '';
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            current = item.id;
          }
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [navItems]);

  const isAnchorCv = !profile.cv_file_url || profile.cv_file_url.startsWith('#');
  const cvHref = profile.cv_file_url || '#contact';

  return (
    <>
      {/* Soft Mobile Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Floating Minimalist Glass Capsule Navbar */}
      <header
        className={`fixed top-0 inset-x-0 z-50 pointer-events-none transition-all duration-300 ${
          scrolled ? 'pt-2.5 sm:pt-3' : 'pt-3.5 sm:pt-5'
        }`}
      >
        <div className="mx-auto max-w-[1040px] px-6 sm:px-10 md:px-12">
          <nav
            aria-label="Navigasi Utama"
            className={`pointer-events-auto relative flex items-center justify-between gap-3 rounded-full border transition-all duration-300 px-3.5 sm:px-4 py-2 ${
              scrolled || mobileOpen
                ? 'border-slate-200/85 bg-white/88 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.1)] backdrop-blur-xl'
                : 'border-slate-200/65 bg-white/72 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.05)] backdrop-blur-lg'
            }`}
          >
            {/* Brand + Live Pulse Dot */}
            <a
              href="#hero"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 pl-1 group focus:outline-none min-w-0"
            >
              <div className="relative shrink-0">
                <FinanceBrandMark size="sm" className="h-8 w-8 rounded-full" />
                {profile.availability_active && (
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </span>
                )}
              </div>
              <span className="truncate max-w-[140px] sm:max-w-none text-[15px] sm:text-base font-extrabold tracking-tight text-slate-900">
                {profile.navbar_brand}
                <span className="text-emerald-600">.</span>
              </span>
            </a>

            {/* Desktop Pill Navigation */}
            <div className="hidden lg:flex items-center gap-0.5 rounded-full bg-slate-100/75 p-1">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                      isActive ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="landingNavPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                );
              })}
            </div>

            {/* Desktop Actions (Bio Hub + CV — Clean, Zero Admin Button) */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <Link
                to="/bio"
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition-colors"
              >
                <span>Bio</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>

              {profile.cv_button_text && (
                <a
                  href={cvHref}
                  target={isAnchorCv ? undefined : '_blank'}
                  rel={isAnchorCv ? undefined : 'noopener noreferrer'}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-[13px] font-semibold text-white shadow-xs hover:bg-emerald-600 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{profile.cv_button_text}</span>
                </a>
              )}
            </div>

            {/* Mobile Trigger */}
            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              <Link
                to="/bio"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50/90 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
              >
                <Sparkles className="h-3 w-3 text-emerald-600" />
                <span>Bio</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200/80 transition-colors"
                aria-label="Toggle Menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </nav>

          {/* Floating Mobile Menu Card */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-auto lg:hidden mt-2.5 overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.16)] backdrop-blur-xl"
              >
                <div className="grid grid-cols-2 gap-1.5">
                  {navItems.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`rounded-2xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-800 font-bold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>

                {profile.cv_button_text && (
                  <div className="mt-2.5 pt-2.5 border-t border-slate-100">
                    <a
                      href={cvHref}
                      target={isAnchorCv ? undefined : '_blank'}
                      rel={isAnchorCv ? undefined : 'noopener noreferrer'}
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{profile.cv_button_text}</span>
                    </a>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
};
