import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ActiveView } from '../types';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  user: User | null;
  isAdmin: boolean;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'profiles', label: 'Profiles' },
  { id: 'membership', label: 'Membership' },
  { id: 'contact', label: 'Contact Us' },
];

export function Header({
  activeView,
  onNavigate,
  user,
  isAdmin,
  onOpenAuthModal,
  onSignOut,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: ActiveView) => {
    onNavigate(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#5E0F1F] border-b border-[#C49A3B] text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D8B45A] rounded"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 28 28"
            className="w-6 h-6 text-[#D8B45A] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="14" cy="16" r="7.5" />
            <path d="M10.5 7.5L14 4l3.5 3.5L14 10l-3.5-2.5z" fill="currentColor" stroke="none" />
          </svg>
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#F5D98B]">
            Virat Marriage Links
          </span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#F8EFE2]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-[#F5D98B] border-[#C49A3B]'
                    : 'text-[#F8EFE2]/90 border-transparent hover:text-[#F5D98B] hover:border-[#C49A3B]/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                activeView === 'admin'
                  ? 'text-[#F5D98B] border-[#C49A3B]'
                  : 'text-[#F5D98B]/80 border-transparent hover:text-[#F5D98B]'
              }`}
            >
              Bureau Desk
            </button>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleNav('portal')}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold hover:bg-[#D8B45A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              My Portal
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold hover:bg-[#D8B45A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login / Register
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-md text-[#F5D98B] hover:bg-white/10 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#4A0B18] border-t border-[#C49A3B]/40 px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeView === item.id
                  ? 'bg-[#5E0F1F] text-[#F5D98B]'
                  : 'text-[#F8EFE2] hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'admin'
                  ? 'bg-[#5E0F1F] text-[#F5D98B]'
                  : 'text-[#F5D98B] hover:bg-white/5'
              }`}
            >
              Bureau Desk
            </button>
          )}
          <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('portal')}
                  className="w-full py-2.5 px-4 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold text-center cursor-pointer"
                >
                  My Portal ({user.displayName?.split(' ')[0] || 'Member'})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                  className="w-full py-2.5 px-4 rounded-md border border-[#C49A3B]/60 text-[#F8EFE2] text-sm font-medium text-center cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuthModal();
                }}
                className="w-full py-2.5 px-4 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold text-center cursor-pointer"
              >
                Login / Free Registration
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
