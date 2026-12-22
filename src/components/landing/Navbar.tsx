import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Download, Menu, QrCode, X, Lock } from 'lucide-react';
import { SiteProfile } from '../../types/database';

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

  const navItems = [
    { label: profile.about_badge || 'About', href: '#about', show: true },
    { label: 'Skills & Tools', href: '#skills', show: hasSkills },
    { label: 'Pengalaman', href: '#experience', show: hasExperienceOrEdu },
    { label: 'Studi Kasus', href: '#projects', show: hasProjects },
    { label: 'Sertifikasi', href: '#certifications', show: hasCertifications },
    { label: 'Kontak', href: '#contact', show: true },
  ].filter((item) => item.show);

  const isAnchorCv = !profile.cv_file_url || profile.cv_file_url.startsWith('#');
  const cvHref = profile.cv_file_url || '#contact';

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/90 bg-white/85 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#hero"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm group-hover:bg-emerald-700 transition-colors">
            <BarChart3 className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
            {profile.navbar_brand}
          </span>
        </a>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA + Bio Hub + Admin Shortcut */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            to="/bio"
            title="Official Bio Link Hub"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#F4FAF7] px-3.5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100/80 transition-colors"
          >
            <QrCode className="h-4 w-4 text-emerald-600" />
            <span>Bio Hub</span>
          </Link>
          {profile.cv_button_text && (
            <a
              href={cvHref}
              target={isAnchorCv ? undefined : '_blank'}
              rel={isAnchorCv ? undefined : 'noopener noreferrer'}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-all"
            >
              <Download className="h-4 w-4" />
              <span>{profile.cv_button_text}</span>
            </a>
          )}
          <Link
            to="/admin"
            title="Admin CMS"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
          >
            <Lock className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex lg:hidden items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden border-t border-emerald-100 bg-white/95 backdrop-blur-md"
          >
            <div className="mx-auto max-w-7xl px-4 py-4 space-y-1.5">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
                {profile.cv_button_text && (
                  <a
                    href={cvHref}
                    target={isAnchorCv ? undefined : '_blank'}
                    rel={isAnchorCv ? undefined : 'noopener noreferrer'}
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>{profile.cv_button_text}</span>
                  </a>
                )}
                <Link
                  to="/bio"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  <QrCode className="h-4 w-4" />
                  <span>Bio Link Hub</span>
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
                >
                  <Lock className="h-4 w-4" />
                  <span>Admin CMS</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
