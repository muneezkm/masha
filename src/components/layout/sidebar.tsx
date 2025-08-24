'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Home, List, Calendar, Music, Gamepad2, Lock, Camera } from 'lucide-react';
import { MashaLogo } from '../logo';

const menuItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/bucket-list', label: 'Bucket List', icon: List },
  { href: '/planner', label: 'Date Planner', icon: Calendar },
  { href: '/playlist', label: 'Playlist', icon: Music },
  { href: '/challenges', label: 'Challenges', icon: Gamepad2 },
  { href: '/confessions', label: 'Confessions', icon: Lock },
  { href: '/memories', label: 'Memories', icon: Camera },
];

export function MainSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" className="flex flex-col items-center justify-center py-2">
            <MashaLogo className="w-20 h-20" />
            <span className="font-headline text-lg">MASHA</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton 
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label, side: 'right' }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
