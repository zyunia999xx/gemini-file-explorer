'use client';

import { useState } from 'react';
import { Document } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Calendar, HardDrive, FileType, Loader2, Sparkles } from 'lucide-react';

interface FilePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: Document | null;
  storeId: string;
  apiKey: string;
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

function formatDate(dateStr?: string): string {
  if (!dateStr) return '不明';
  return new Date(dateStr).toLocaleString('ja-JP');
}

export function FilePreviewDialog({
  open,
  onOpenChange,
  file,
  storeId,
  apiKey,
}: FilePreviewDialogProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const handleGenerateSummary = async () => {
    if (!file) return;
    setIsLoadingSummary(true);
    setSummaryError(null);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          storeId,
          query: `「${file.displayName || file.name}」というファイルの内容を要約してください。主要なポイントを箇条書きで教えてください。`,
        }),
      });

      if (!res.ok) throw new Error('Failed to generate summary');
      const data = await res.json();
      setSummary(data.answer);
    } catch {
      setSummaryError('サマリーの生成に失敗しました');
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleClose = () => {
    setSummary(null);
    setSummaryError(null);
    onOpenChange(false);
  };

  if (!file) return null;

  const displayName = file.displayName || file.name?.split('/').pop() || '不明';

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            ファイル詳細
          </DialogTitle>
          <DialogDescription>{displayName}</DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">ステータス</p>
                <div>{getStatusBadge(file.state)}</div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <HardDrive className="h-3 w-3" />
                  サイズ
                </p>
                <p className="font-medium">{formatBytes(file.sizeBytes)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <FileType className="h-3 w-3" />
                  MIMEタイプ
                </p>
                <p className="font-medium">{file.mimeType || '不明'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  作成日時
                </p>
                <p className="font-medium">{formatDate(file.createTime)}</p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">リソース名</p>
              <p className="font-mono text-xs bg-muted p-2 rounded break-all">{file.name}</p>
            </div>

            <Separator />

            {/* AI Summary */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-yellow-500" />
                  AIによる内容サマリー
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateSummary}
                  disabled={isLoadingSummary || file.state !== 'ACTIVE'}
                >
                  {isLoadingSummary ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    'サマリー生成'
                  )}
                </Button>
              </div>

              {file.state !== 'ACTIVE' && (
                <p className="text-sm text-muted-foreground">
                  ファイルがアクティブ状態になるとサマリーを生成できます
                </p>
              )}

              {summaryError && (
                <p className="text-sm text-destructive">{summaryError}</p>
              )}

              {summary && (
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">{summary}</p>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
