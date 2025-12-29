'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApiKey } from '@/context/ApiKeyContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, Loader2, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [inputKey, setInputKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setApiKey, setIsValidated, isValidated } = useApiKey();
  const router = useRouter();

  // Already authenticated, redirect
  if (isValidated) {
    router.push('/stores');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: inputKey }),
      });

      const data = await res.json();

      if (data.valid) {
        setApiKey(inputKey);
        setIsValidated(true);
        router.push('/stores');
      } else {
        setError(data.error || 'Invalid API key');
      }
    } catch {
      setError('Failed to validate API key');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Database className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">Gemini File Explorer</CardTitle>
          <CardDescription>
            Gemini APIキーを入力してFile Searchストアを管理
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">APIキー</Label>
              <Input
                id="apiKey"
                type="password"
                placeholder="Gemini APIキーを入力"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                APIキーは{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Google AI Studio
                </a>
                {' '}から取得できます
              </p>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={!inputKey || isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  検証中...
                </>
              ) : (
                '接続'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
