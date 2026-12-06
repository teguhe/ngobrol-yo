import { useState, useRef, useEffect } from 'react';
import { LogOut, ShieldCheck, Info, History, MessageSquare, ChevronDown } from 'lucide-react';
import type { UserProfile } from '../types';

export type ActiveTab = 'practice' | 'history' | 'admin';

interface NavbarProps {
  user: UserProfile;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenAbout: () => void;
  onSignOut: () => void;
}

export function Navbar({
  user,
  activeTab,
  onSelectTab,
  onOpenAbout,
  onSignOut,
}: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="no-print border-b-4 border-black bg-white px-4 sm:px-6 py-3 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectTab('practice')}
            className="bg-[#FACC15] px-3 py-1.5 border-2 border-black font-black text-lg uppercase tracking-wider shadow-[3px_3px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_#000] transition-all cursor-pointer"
          >
            TalkVibe 🎙️
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectTab('practice')}
            className={`flex items-center gap-1.5 px-3 py-1.5 border-2 border-black font-bold text-sm transition-all cursor-pointer ${
              activeTab === 'practice'
                ? 'bg-[#4EFA8B] shadow-[3px_3px_0px_#000] translate-x-[-1px] translate-y-[-1px]'
                : 'bg-white hover:bg-[#F4F0EA]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Practice</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('history')}
            className={`flex items-center gap-1.5 px-3 py-1.5 border-2 border-black font-bold text-sm transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bg-[#38BDF8] shadow-[3px_3px_0px_#000] translate-x-[-1px] translate-y-[-1px]'
                : 'bg-white hover:bg-[#F4F0EA]'
            }`}
          >
            <History className="w-4 h-4" />
            <span>History</span>
          </button>

          {user.isSuperAdmin && (
            <button
              type="button"
              onClick={() => onSelectTab('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 border-2 border-black font-bold text-sm transition-all cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-[#A78BFA] shadow-[3px_3px_0px_#000] translate-x-[-1px] translate-y-[-1px]'
                  : 'bg-white hover:bg-[#F4F0EA]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAbout}
            aria-label="About App"
            className="flex items-center gap-1 px-2.5 py-1.5 border-2 border-black bg-white hover:bg-[#FACC15] font-bold text-sm transition-colors cursor-pointer"
          >
            <Info className="w-4 h-4" />
            <span className="hidden md:inline">About</span>
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 border-2 border-black bg-white hover:bg-[#F4F0EA] shadow-[3px_3px_0px_#000] cursor-pointer"
            >
              <img
                src={user.photoURL}
                alt={user.name}
                className="w-7 h-7 rounded-full border-2 border-black object-cover"
              />
              <span className="hidden sm:inline font-bold text-sm max-w-[120px] truncate">
                {user.name}
              </span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 border-4 border-black bg-white shadow-[6px_6px_0px_#000] p-4 z-50">
                <div className="flex items-center gap-3 pb-3 border-b-2 border-black">
                  <img
                    src={user.photoURL}
                    alt={user.name}
                    className="w-11 h-11 rounded-full border-2 border-black object-cover"
                  />
                  <div className="min-w-0">
                    <p className="font-black text-sm truncate">{user.name}</p>
                    <p className="text-xs font-medium text-neutral-700 truncate">{user.email}</p>
                  </div>
                </div>

                {user.isSuperAdmin && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FACC15] border-2 border-black text-xs font-black uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    SUPER ADMIN
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onSignOut();
                  }}
                  className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#FF6B6B] border-2 border-black font-black text-sm uppercase shadow-[3px_3px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_#000] transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
