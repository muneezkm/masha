'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/use-auth';
import { UserNav } from './user-nav';

export function Header() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur-sm">
      <div className="flex items-center h-14 px-4 sm:px-6">
        <div className="md:hidden">
          <SidebarTrigger />
        </div>
        <div className="flex-1">
          {user && (
            <span className="font-semibold text-lg hidden md:inline-block">
              Welcome, <span className="font-headline text-primary">{user.name}</span>!
            </span>
          )}
        </div>
        <div className="flex items-center ml-auto">
          <UserNav />
        </div>
      </div>
    </header>
  );
}
