import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Target,
  BookOpen,
  Calculator,
  SlidersHorizontal,
  Sparkles,
  Settings,
  LogOut,
  MoreHorizontal,
  X,
  Scale,
  History,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { OfflineBadge } from '../components/ui/OfflineBadge';
import { useAppStore, useActiveDataset } from '../store/useAppStore';
import { useBackendSync } from '../hooks/useBackendSync';
import { authService } from '../services/authService';

const SIDEBAR_ITEMS = [
  { label: 'Overview', to: '/app/dashboard', icon: LayoutDashboard },
  { label: 'My Sapna', to: '/app/dreams', icon: Target },
  { label: 'Digital Khata', to: '/app/khata', icon: BookOpen },
  { label: 'Crop Planner', to: '/app/planner', icon: Calculator },
  { label: 'Simulator', to: '/app/simulator', icon: SlidersHorizontal },
  { label: 'AI Saathi', to: '/app/saathi', icon: Sparkles },
  { label: 'Settings', to: '/app/settings', icon: Settings },
];

export const DashboardLayout: React.FC = () => {
  const [moreOpen, setMoreOpen] = useState(false);
  const sessionMode = useAppStore((s) => s.sessionMode);
  const pendingSyncCount = useAppStore((s) => s.pendingSyncCount);
  const logout = useAppStore((s) => s.logout);
  const dataset = useActiveDataset();
  const navigate = useNavigate();

  useBackendSync();

  const handleLogout = async () => {
    if (sessionMode === 'user') {
      try {
        await authService.logout();
      } catch {
        // ignore network errors during logout
      }
    }
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-ivory font-sans text-charcoal">
      {/* Desktop 240px Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-white">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Link to="/app/dashboard" aria-label="FasalSapna Dashboard">
            <BrandLogo variant="full" theme="dark" size="sm" />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1" aria-label="App navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-sage font-semibold text-forest'
                      : 'font-medium text-muted hover:bg-ivory hover:text-charcoal'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-border p-3 space-y-1">
          <div className="px-3.5 py-2 text-xs text-muted truncate">
            {dataset.profile.name || 'Farmer'} • {dataset.profile.district}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-muted hover:bg-ivory hover:text-charcoal"
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-60 pb-20 lg:pb-0">
        {/* Compact Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white px-5 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <BrandLogo variant="symbol" theme="dark" size="sm" />
            </div>
            {sessionMode === 'demo' && (
              <span className="rounded border border-border bg-ivory px-2.5 py-1 text-xs font-semibold text-forest">
                Demo Farm
              </span>
            )}
            <span className="hidden text-sm text-muted sm:inline">
              {dataset.farmPlan.crop} • {dataset.farmPlan.landSize} {dataset.farmPlan.landUnit}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {pendingSyncCount > 0 && (
              <span className="rounded border border-status-warning/40 bg-ivory px-2.5 py-1 text-xs font-medium text-status-warning">
                {pendingSyncCount} pending sync
              </span>
            )}
            <OfflineBadge />
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-border px-3 py-1 text-xs font-semibold text-charcoal"
            >
              Exit
            </button>
          </div>
        </header>

        <main className="flex-1 px-5 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10 max-w-5xl w-full">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-white lg:hidden"
        aria-label="Mobile app navigation"
      >
        <NavLink
          to="/app/dashboard"
          className={({ isActive }) =>
            `flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] ${
              isActive ? 'text-forest font-semibold' : 'text-muted font-medium'
            }`
          }
        >
          <LayoutDashboard className="h-5 w-5" strokeWidth={1.75} />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/app/khata"
          className={({ isActive }) =>
            `flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] ${
              isActive ? 'text-forest font-semibold' : 'text-muted font-medium'
            }`
          }
        >
          <BookOpen className="h-5 w-5" strokeWidth={1.75} />
          <span>Khata</span>
        </NavLink>
        <NavLink
          to="/app/dreams"
          className={({ isActive }) =>
            `flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] ${
              isActive ? 'text-forest font-semibold' : 'text-muted font-medium'
            }`
          }
        >
          <Target className="h-5 w-5" strokeWidth={1.75} />
          <span>My Sapna</span>
        </NavLink>
        <NavLink
          to="/app/saathi"
          className={({ isActive }) =>
            `flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] ${
              isActive ? 'text-forest font-semibold' : 'text-muted font-medium'
            }`
          }
        >
          <Sparkles className="h-5 w-5" strokeWidth={1.75} />
          <span>AI Saathi</span>
        </NavLink>
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted"
        >
          <MoreHorizontal className="h-5 w-5" strokeWidth={1.75} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-charcoal/40 lg:hidden">
          <div className="w-full rounded-t-xl bg-white p-5 pb-8">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-base font-bold text-charcoal">More Tools</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-border"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { label: 'Crop Planner', to: '/app/planner', icon: Calculator },
                { label: 'Simulator', to: '/app/simulator', icon: SlidersHorizontal },
                { label: 'Compare Buyers', to: '/app/buyers', icon: Scale },
                { label: 'Harvest Journey', to: '/app/journey', icon: History },
                { label: 'Settings', to: '/app/settings', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    className="flex min-h-[48px] items-center gap-2.5 rounded-lg border border-border bg-ivory/60 px-3.5 py-2.5 text-sm font-medium text-charcoal"
                  >
                    <Icon className="h-4 w-4 text-forest" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
