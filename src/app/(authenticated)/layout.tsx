'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApiKey } from '@/context/ApiKeyContext';
import { Header } from '@/components/layout/Header';
import { DesktopSidebar } from '@/components/layout/Sidebar';

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isValidated } = useApiKey();
  const router = useRouter();

  useEffect(() => {
    if (!isValidated) {
      router.push('/');
    }
  }, [isValidated, router]);

  if (!isValidated) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <DesktopSidebar />
        <main className="flex-1 p-4 md:p-6 bg-muted/10">{children}</main>
      </div>
    </div>
  );
}
