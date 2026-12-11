'use client';

import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import { usePathname } from 'next/navigation';
import Footer from './Footer';

interface ClientLayoutContentProps {
  children: React.ReactNode;
}

export default function ClientLayoutContent({ children }: ClientLayoutContentProps) {
  const { user, logout, loading, mounted } = useAuth();
  const pathname = usePathname();

  // Pages where navbar should be hidden
  const hideNavbarPages = ['/login', '/register', '/forgot-password', '/verify-email', '/email-verified', '/sanatan-super-admin', '/sanatan-super-admin/users', '/sanatan-super-admin/settings', '/sanatan-super-admin/content', '/sanatan-super-admin/contacts', '/sanatan-super-admin/super-admin'];
  const shouldHideNavbar = hideNavbarPages.includes(pathname) || pathname.startsWith('/sanatan-super-admin/users/');

  // Show loading state until mounted to prevent hydration mismatch. These pages
  // are public, so they render at once (and in the server HTML, for crawlers)
  // while only the navbar's account area waits for the auth check.
  const authPending = !mounted || loading;
  const rendersWithoutAuth = ['/', '/about', '/contact'].includes(pathname) || /^\/(blogs|authors|dashboard|donate|write-blog)(\/|$)/.test(pathname);
  if (authPending && !rendersWithoutAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-600"></div>
      </div>
    );
  }



  return (
    <>
      {!shouldHideNavbar && <Navbar user={user} authPending={authPending} onLogout={logout} />}
      <div className="min-h-screen">{children}</div>
      {!shouldHideNavbar && <Footer />}
    </>
  );
} 