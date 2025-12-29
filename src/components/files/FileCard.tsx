'use client';

import { motion } from 'framer-motion';
import { Document } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Trash2, Loader2, Eye } from 'lucide-react';

interface FileCardProps {
  file: Document;
  onDelete: (fileName: string) => void;
  onPreview?: (file: Document) => void;
  isDeleting?: boolean;
  index?: number;
}

function getStatusBadge(state: string) {
  switch (state) {
    case 'ACTIVE':
      return <Badge className="bg-green-500">有効</Badge>;
    case 'INDEXING':
      return <Badge className="bg-yellow-500">インデックス中</Badge>;
    case 'FAILED':
      return <Badge variant="destructive">失敗</Badge>;
    default:
      return <Badge variant="secondary">不明</Badge>;
  }
}

function formatBytes(bytes?: number | string): string {
  if (!bytes) return '不明';
  const numBytes = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
  if (numBytes < 1024) return `${numBytes} B`;
  if (numBytes < 1024 * 1024) return `${(numBytes / 1024).toFixed(1)} KB`;
  return `${(numBytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileCard({ file, onDelete, onPreview, isDeleting, index = 0 }: FileCardProps) {
  const displayName = file.displayName || file.name?.split('/').pop() || 'Unknown';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <FileText className="h-8 w-8 text-muted-foreground shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-medium truncate">{displayName}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {getStatusBadge(file.state)}
                <span className="text-xs text-muted-foreground">
                  {formatBytes(file.sizeBytes)}
                </span>
                {file.mimeType && (
                  <span className="text-xs text-muted-foreground">{file.mimeType}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {onPreview && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary"
                onClick={() => onPreview(file)}
                title="詳細を表示"
              >
                <Eye className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(file.name || '')}
              disabled={isDeleting}
              title="削除"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
    </motion.div>
  );
}
