'use client';

import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import { usePathname } from 'next/navigation';
import { isAdminPath } from '@/lib/adminSession';
import Footer from './Footer';
import PageLoader from './PageLoader';

interface ClientLayoutContentProps {
  children: React.ReactNode;
}

export default function ClientLayoutContent({ children }: ClientLayoutContentProps) {
  const { user, logout, loading, mounted } = useAuth();
  const pathname = usePathname();

  // Pages where navbar should be hidden
  const hideNavbarPages = ['/login', '/register', '/forgot-password', '/verify-email', '/email-verified'];
  const shouldHideNavbar = hideNavbarPages.includes(pathname) || isAdminPath(pathname);

  // Show loading state until mounted to prevent hydration mismatch. These pages
  // are public, so they render at once (and in the server HTML, for crawlers)
  // while only the navbar's account area waits for the auth check.
  const authPending = !mounted || loading;
  const rendersWithoutAuth = ['/', '/about', '/contact', '/privacy', '/terms'].includes(pathname) || /^\/(blogs|authors|dashboard|donate|write-blog)(\/|$)/.test(pathname);
  if (authPending && !rendersWithoutAuth && !isAdminPath(pathname)) {
    return <PageLoader />;
  }



  return (
    <>
      {!shouldHideNavbar && <Navbar user={user} authPending={authPending} onLogout={logout} />}
      <div className="min-h-screen">{children}</div>
      {!shouldHideNavbar && <Footer />}
    </>
  );
} 