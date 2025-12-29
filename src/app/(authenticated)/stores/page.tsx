'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiKey } from '@/context/ApiKeyContext';
import { Store } from '@/lib/types';
import { StoreCard } from '@/components/stores/StoreCard';
import { CreateStoreDialog } from '@/components/stores/CreateStoreDialog';
import { DeleteStoreDialog } from '@/components/stores/DeleteStoreDialog';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { StoreCardSkeleton } from '@/components/skeletons/StoreCardSkeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { FolderOpen, AlertCircle } from 'lucide-react';

export default function StoresPage() {
  const { apiKey } = useApiKey();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['stores'],
    queryFn: async () => {
      const res = await fetch('/api/stores', {
        headers: { 'x-api-key': apiKey || '' },
      });
      if (!res.ok) throw new Error('Failed to fetch stores');
      return res.json() as Promise<{ stores: Store[] }>;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (displayName: string) => {
      const res = await fetch('/api/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey || '',
        },
        body: JSON.stringify({ displayName }),
      });
      if (!res.ok) throw new Error('Failed to create store');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('ストアを作成しました');
    },
    onError: () => {
      toast.error('ストアの作成に失敗しました');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (storeName: string) => {
      const storeId = storeName.split('/').pop();
      const res = await fetch(`/api/stores/${storeId}`, {
        method: 'DELETE',
        headers: { 'x-api-key': apiKey || '' },
      });
      if (!res.ok) throw new Error('Failed to delete store');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('ストアを削除しました');
    },
    onError: () => {
      toast.error('ストアの削除に失敗しました');
    },
  });

  return (
    <div>
      <Breadcrumbs />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">ストア一覧</h1>
          <p className="text-sm md:text-base text-muted-foreground">File Searchストアを管理</p>
        </div>
        <CreateStoreDialog onCreateStore={(name) => createMutation.mutateAsync(name)} />
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>ストアの読み込みに失敗しました。再試行してください。</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <StoreCardSkeleton count={6} />
      ) : data?.stores.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">ストアがありません</h3>
          <p className="text-muted-foreground">最初のストアを作成して始めましょう</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.stores.map((store, index) => (
            <StoreCard
              key={store.name}
              store={store}
              onDelete={(name) => setDeleteTarget(name)}
              index={index}
            />
          ))}
        </div>
      )}

      <DeleteStoreDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        storeName={deleteTarget || ''}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteMutation.mutateAsync(deleteTarget);
          }
        }}
      />
    </div>
  );
}
