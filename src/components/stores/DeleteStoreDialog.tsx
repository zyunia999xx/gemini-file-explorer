'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertTriangle } from 'lucide-react';

interface DeleteStoreDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeName: string;
  onConfirm: () => Promise<void>;
}

export function DeleteStoreDialog({
  open,
  onOpenChange,
  storeName,
  onConfirm,
}: DeleteStoreDialogProps) {
  const [confirmText, setConfirmText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const storeId = storeName.split('/').pop() || '';
  const isConfirmed = confirmText === storeId;

  const handleConfirm = async () => {
    if (!isConfirmed) return;
    setIsLoading(true);
    try {
      await onConfirm();
      setConfirmText('');
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            <DialogTitle>ストアを削除</DialogTitle>
          </div>
          <DialogDescription>
            この操作は取り消せません。このストア内のすべてのファイルが完全に削除されます。
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Label htmlFor="confirm">
            確認のため <span className="font-mono font-bold">{storeId}</span> と入力してください
          </Label>
          <Input
            id="confirm"
            placeholder="ストアIDを入力"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="mt-2"
          />
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setConfirmText('');
              onOpenChange(false);
            }}
          >
            キャンセル
          </Button>
          <Button
            variant="destructive"
            disabled={!isConfirmed || isLoading}
            onClick={handleConfirm}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                削除中...
              </>
            ) : (
              '削除'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
