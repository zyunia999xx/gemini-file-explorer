import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

function getApiKey(request: NextRequest): string {
  const apiKey = request.headers.get('x-api-key');
  if (!apiKey) {
    throw new Error('API key is required');
  }
  return apiKey;
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ storeId: string; fileId: string }> }
) {
  try {
    const apiKey = getApiKey(request);
    const { storeId, fileId } = await params;
    const client = new GoogleGenAI({ apiKey });

    const documentName = `fileSearchStores/${storeId}/documents/${fileId}`;
    await client.fileSearchStores.documents.delete({ name: documentName });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete file error:', error);
    return NextResponse.json(
      { error: { code: 'DELETE_FAILED', message: 'Failed to delete file' } },
      { status: 500 }
    );
  }
}
