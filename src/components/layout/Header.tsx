'use client';

import { useState } from 'react';
import { useApiKey } from '@/context/ApiKeyContext';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Sidebar } from '@/components/layout/Sidebar';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { LogOut, Database, Menu } from 'lucide-react';

export function Header() {
  const { clearApiKey } = useApiKey();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="h-14 border-b bg-background px-4 md:px-6 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                メニュー
              </SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
        <Database className="h-6 w-6 text-primary" />
        <h1 className="font-semibold text-base md:text-lg">Gemini File Explorer</h1>
      </div>
      <div className="flex items-center gap-1 md:gap-2">
        <ThemeToggle />
        <Button variant="ghost" size="sm" onClick={clearApiKey} className="hidden sm:flex">
          <LogOut className="h-4 w-4 mr-2" />
          ログアウト
        </Button>
        <Button variant="ghost" size="icon" onClick={clearApiKey} className="sm:hidden">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
