'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Upload, File, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface UploadItem {
  file: File;
  status: 'pending' | 'uploading' | 'completed' | 'failed';
  error?: string;
}

interface FileUploadZoneProps {
  onUpload: (file: File) => Promise<void>;
}

export function FileUploadZone({ onUpload }: FileUploadZoneProps) {
  const [uploads, setUploads] = useState<UploadItem[]>([]);

  const processUploads = useCallback(
    async (files: File[]) => {
      const newUploads: UploadItem[] = files.map((file) => ({
        file,
        status: 'pending' as const,
      }));

      setUploads((prev) => [...prev, ...newUploads]);

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const uploadIndex = uploads.length + i;

        setUploads((prev) =>
          prev.map((u, idx) =>
            idx === uploadIndex ? { ...u, status: 'uploading' as const } : u
          )
        );

        try {
          await onUpload(file);
          setUploads((prev) =>
            prev.map((u, idx) =>
              idx === uploadIndex ? { ...u, status: 'completed' as const } : u
            )
          );
        } catch (error) {
          setUploads((prev) =>
            prev.map((u, idx) =>
              idx === uploadIndex
                ? {
                    ...u,
                    status: 'failed' as const,
                    error: error instanceof Error ? error.message : 'Upload failed',
                  }
                : u
            )
          );
        }
      }

      // Clear completed uploads after 3 seconds
      setTimeout(() => {
        setUploads((prev) => prev.filter((u) => u.status !== 'completed'));
      }, 3000);
    },
    [onUpload, uploads.length]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      processUploads(acceptedFiles);
    },
    [processUploads]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/*': ['.txt', '.md', '.csv', '.json'],
      'application/pdf': ['.pdf'],
      'application/json': ['.json'],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
  });

  const activeUploads = uploads.filter((u) => u.status !== 'completed');

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50'
        )}
      >
        <input {...getInputProps()} />
        <Upload
          className={cn(
            'h-10 w-10 mx-auto mb-4',
            isDragActive ? 'text-primary' : 'text-muted-foreground'
          )}
        />
        {isDragActive ? (
          <p className="text-primary font-medium">ここにファイルをドロップ...</p>
        ) : (
          <>
            <p className="font-medium">ファイルをドラッグ＆ドロップ</p>
            <p className="text-sm text-muted-foreground mt-1">
              またはクリックしてファイルを選択（PDF, TXT, MD, CSV, JSON - 最大100MB）
            </p>
          </>
        )}
      </div>

      <AnimatePresence>
        {activeUploads.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Card>
              <CardContent className="p-4 space-y-3">
                {activeUploads.map((upload, index) => (
                  <motion.div
                    key={upload.file.name + index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                    className="flex items-center gap-3"
                  >
                    <File className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{upload.file.name}</p>
                      {upload.status === 'uploading' && (
                        <Progress value={50} className="h-1 mt-1" />
                      )}
                      {upload.status === 'failed' && (
                        <p className="text-xs text-destructive mt-1">{upload.error}</p>
                      )}
                    </div>
                    <div className="shrink-0">
                      {upload.status === 'pending' && (
                        <span className="text-xs text-muted-foreground">待機中...</span>
                      )}
                      {upload.status === 'uploading' && (
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      )}
                      {upload.status === 'completed' && (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                      {upload.status === 'failed' && (
                        <XCircle className="h-4 w-4 text-destructive" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
