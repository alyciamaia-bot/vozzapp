import React from 'react';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { MiniPlayer } from '../player/MiniPlayer';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  hideHeader?: boolean;
  hideNav?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, hideHeader, hideNav }) => {
  const { player } = useStore();
  const hasPlayer = !!player.currentPost;

  return (
    <div className="min-h-screen bg-[#ECE5DD] dark:bg-gray-950">
      {!hideHeader && <Header />}

      <main
        className={cn(
          'max-w-2xl mx-auto',
          !hideNav && 'pb-20',
          hasPlayer && !hideNav && 'pb-36'
        )}
      >
        {children}
      </main>

      {!hideNav && <MobileNav />}
      <MiniPlayer />
    </div>
  );
};
