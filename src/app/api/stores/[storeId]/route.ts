import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

function getApiKey(request: NextRequest): string {
  const apiKey = request.headers.get('x-api-key');
  if (!apiKey) {
    throw new Error('API key is required');
  }
  return apiKey;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ storeId: string }> }
) {
  try {
    const apiKey = getApiKey(request);
    const { storeId } = await params;
    const client = new GoogleGenAI({ apiKey });

    const storeName = `fileSearchStores/${storeId}`;
    const store = await client.fileSearchStores.get({ name: storeName });

    return NextResponse.json({
      store: {
        name: store.name,
        displayName: store.displayName,
        createTime: store.createTime,
        updateTime: store.updateTime,
      },
    });
  } catch (error) {
    console.error('Get store error:', error);
    return NextResponse.json(
      { error: { code: 'GET_FAILED', message: 'Failed to get store' } },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ storeId: string }> }
) {
  try {
    const apiKey = getApiKey(request);
    const { storeId } = await params;
    const client = new GoogleGenAI({ apiKey });

    const storeName = `fileSearchStores/${storeId}`;
    await client.fileSearchStores.delete({ name: storeName });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete store error:', error);
    return NextResponse.json(
      { error: { code: 'DELETE_FAILED', message: 'Failed to delete store' } },
      { status: 500 }
    );
  }
}
