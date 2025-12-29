'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiKey } from '@/context/ApiKeyContext';
import { Document } from '@/lib/types';
import { FileCard } from '@/components/files/FileCard';
import { FileUploadZone } from '@/components/files/FileUploadZone';
import { FilePreviewDialog } from '@/components/files/FilePreviewDialog';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { FileCardSkeleton } from '@/components/skeletons/FileCardSkeleton';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { ArrowLeft, FileText, AlertCircle, RefreshCw } from 'lucide-react';

export default function StoreDetailPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = use(params);
  const { apiKey } = useApiKey();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deletingFiles, setDeletingFiles] = useState<Set<string>>(new Set());
  const [previewFile, setPreviewFile] = useState<Document | null>(null);

  const { data: storeData } = useQuery({
    queryKey: ['store', storeId],
    queryFn: async () => {
      const res = await fetch(`/api/stores/${storeId}`, {
        headers: { 'x-api-key': apiKey || '' },
      });
      if (!res.ok) throw new Error('Failed to fetch store');
      return res.json();
    },
  });

  const {
    data: filesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['files', storeId],
    queryFn: async () => {
      const res = await fetch(`/api/stores/${storeId}/files`, {
        headers: { 'x-api-key': apiKey || '' },
      });
      if (!res.ok) throw new Error('Failed to fetch files');
      return res.json() as Promise<{ files: Document[] }>;
    },
    refetchInterval: 5000, // Poll for status updates
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('displayName', file.name);

      const res = await fetch(`/api/stores/${storeId}/files`, {
        method: 'POST',
        headers: { 'x-api-key': apiKey || '' },
        body: formData,
      });
      if (!res.ok) throw new Error('Failed to upload file');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files', storeId] });
      toast.success('ファイルをアップロードしました');
    },
    onError: () => {
      toast.error('ファイルのアップロードに失敗しました');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (fileName: string) => {
      const fileId = fileName.split('/').pop();
      const res = await fetch(`/api/stores/${storeId}/files/${fileId}`, {
        method: 'DELETE',
        headers: { 'x-api-key': apiKey || '' },
      });
      if (!res.ok) throw new Error('Failed to delete file');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files', storeId] });
      toast.success('ファイルを削除しました');
    },
    onError: () => {
      toast.error('ファイルの削除に失敗しました');
    },
  });

  const handleDeleteFile = async () => {
    if (!deleteTarget) return;
    setDeletingFiles((prev) => new Set(prev).add(deleteTarget));
    try {
      await deleteMutation.mutateAsync(deleteTarget);
    } finally {
      setDeletingFiles((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget);
        return next;
      });
      setDeleteTarget(null);
    }
  };

  const storeName = storeData?.store?.displayName || storeId;

  return (
    <div>
      <Breadcrumbs storeName={storeName} />
      <div className="flex items-center gap-2 md:gap-4 mb-6">
        <Link href="/stores">
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl md:text-2xl font-bold truncate">{storeName}</h1>
          <p className="text-sm md:text-base text-muted-foreground">このストア内のファイルを管理</p>
        </div>
        <Button variant="outline" size="icon" onClick={() => refetch()} className="shrink-0">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="mb-6">
        <FileUploadZone onUpload={(file) => uploadMutation.mutateAsync(file)} />
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>ファイルの読み込みに失敗しました。再試行してください。</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">
          ファイル {filesData?.files && `(${filesData.files.length}件)`}
        </h2>

        {isLoading ? (
          <FileCardSkeleton count={5} />
        ) : filesData?.files.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12 border rounded-lg"
          >
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">ファイルがありません</h3>
            <p className="text-muted-foreground">ファイルをアップロードしてインデックスを開始</p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {filesData?.files.map((file, index) => (
              <FileCard
                key={file.name}
                file={file}
                onDelete={(name) => setDeleteTarget(name)}
                onPreview={(f) => setPreviewFile(f)}
                isDeleting={deletingFiles.has(file.name || '')}
                index={index}
              />
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ファイルを削除</DialogTitle>
            <DialogDescription>
              このファイルを削除してもよろしいですか？この操作は取り消せません。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              キャンセル
            </Button>
            <Button variant="destructive" onClick={handleDeleteFile}>
              削除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FilePreviewDialog
        open={!!previewFile}
        onOpenChange={(open) => !open && setPreviewFile(null)}
        file={previewFile}
        storeId={storeId}
        apiKey={apiKey || ''}
      />
    </div>
  );
}
