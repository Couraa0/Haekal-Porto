import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  QrCode,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export interface AdminOutletContext {
  refreshUnreadCount: () => Promise<void>;
}

export const AdminLayout: React.FC = () => {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const { count } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false);
    setUnreadCount(count ?? 0);
  }, []);

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount, location.pathname]);

  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await signOut();
    showToast('info', 'Sesi Berakhir', 'Anda telah keluar dari Dashboard Admin.');
    navigate('/login');
  };

  const navItems = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/profile', label: 'Profil, Hero & Umum', icon: UserCog, end: false },
    { to: '/admin/bio', label: 'Bio Hub Manager', icon: QrCode, end: false },
    { to: '/admin/projects', label: 'Case Studies & Kategori', icon: FolderKanban, end: false },
    { to: '/admin/experience', label: 'Pengalaman & Pendidikan', icon: Briefcase, end: false },
    { to: '/admin/skills', label: 'Skills & Software', icon: Wrench, end: false },
    { to: '/admin/certifications', label: 'Sertifikasi & Lisensi', icon: Award, end: false },
    {
      to: '/admin/messages',
      label: 'Kotak Masuk Pesan',
      icon: Mail,
      end: false,
      badge: unreadCount,
    },
  ];

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            title={collapsed && !isMobile ? item.label : undefined}
            className={({ isActive }) =>
              `group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-[#ECFDF5] hover:text-emerald-800'
              }`
            }
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon className="h-5 w-5 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </div>

            {typeof item.badge === 'number' && item.badge > 0 && (!collapsed || isMobile) && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white tabular-nums">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F4FAF7] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-emerald-100 bg-white transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-68'
        }`}
        style={{ width: collapsed ? '5rem' : '17rem' }}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
          <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <BarChart3 className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-slate-900">Finance CMS</p>
                <p className="truncate text-[11px] font-medium text-emerald-700">
                  Admin Dashboard
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
            aria-label="Collapse sidebar"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-slate-100 p-3 space-y-2">
          {!collapsed && user?.email && (
            <div className="rounded-xl bg-[#F4FAF7] px-3 py-2 border border-emerald-100">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Login Sebagai
              </p>
              <p className="truncate text-xs font-semibold text-slate-800">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? 'Keluar' : undefined}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Keluar Akun</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Finance CMS</p>
                    <p className="text-[11px] font-medium text-emerald-700">Admin Dashboard</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500"
                  aria-label="Tutup menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {renderNavLinks(true)}

              <div className="border-t border-slate-100 p-3 space-y-2">
                {user?.email && (
                  <div className="rounded-xl bg-[#F4FAF7] px-3 py-2 border border-emerald-100">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Login Sebagai
                    </p>
                    <p className="truncate text-xs font-semibold text-slate-800">{user.email}</p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Keluar Akun</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-emerald-100 bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex lg:hidden items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-emerald-50"
              aria-label="Buka menu admin"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-slate-900">
              Dashboard Pengelolaan Portofolio
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/bio"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
            >
              <QrCode className="h-3.5 w-3.5 text-emerald-600" />
              <span>Bio Hub</span>
            </a>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3.5 py-2 text-xs sm:text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <span>Lihat Landing Page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet context={{ refreshUnreadCount } satisfies AdminOutletContext} />
        </main>
      </div>
    </div>
  );
};
