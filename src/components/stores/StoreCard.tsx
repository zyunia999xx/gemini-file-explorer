'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Store } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FolderOpen, Trash2, Calendar } from 'lucide-react';

interface StoreCardProps {
  store: Store;
  onDelete: (storeName: string) => void;
  index?: number;
}

export function StoreCard({ store, onDelete, index = 0 }: StoreCardProps) {
  const storeId = store.name?.split('/').pop() || '';
  const displayName = store.displayName || storeId;
  const createdAt = store.createTime
    ? new Date(store.createTime).toLocaleDateString('ja-JP')
    : '不明';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="hover:shadow-lg hover:scale-[1.02] transition-all duration-200">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">{displayName}</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.preventDefault();
              onDelete(store.name || '');
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
          <Calendar className="h-3 w-3" />
          <span>{createdAt}</span>
        </div>
        <Link href={`/stores/${storeId}`}>
          <Button variant="outline" className="w-full">
            ファイル管理
          </Button>
        </Link>
      </CardContent>
      </Card>
    </motion.div>
  );
}
