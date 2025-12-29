'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Home } from 'lucide-react';
import { Fragment } from 'react';

const pathNameMap: Record<string, string> = {
  stores: 'ストア一覧',
  playground: 'プレイグラウンド',
};

interface BreadcrumbsProps {
  storeName?: string;
}

export function Breadcrumbs({ storeName }: BreadcrumbsProps) {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  const breadcrumbs = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    const isLast = index === segments.length - 1;

    let label = pathNameMap[segment] || segment;

    // If this is a store ID and we have storeName, use it
    if (storeName && index === segments.length - 1 && segments[index - 1] === 'stores') {
      label = storeName;
    }

    return { segment, href, label, isLast };
  });

  if (breadcrumbs.length === 0) return null;

  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/stores" className="flex items-center gap-1">
              <Home className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only">ホーム</span>
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {breadcrumbs.map(({ href, label, isLast }, index) => (
          <Fragment key={href}>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {isLast ? (
                <BreadcrumbPage className="max-w-[150px] sm:max-w-none truncate">
                  {label}
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link href={href} className="max-w-[150px] sm:max-w-none truncate">
                    {label}
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
