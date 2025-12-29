import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

function getApiKey(request: NextRequest): string {
  const apiKey = request.headers.get('x-api-key');
  if (!apiKey) {
    throw new Error('API key is required');
  }
  return apiKey;
}

interface StoreResponse {
  name?: string;
  displayName?: string;
  createTime?: string;
  updateTime?: string;
}

export async function GET(request: NextRequest) {
  try {
    const apiKey = getApiKey(request);
    const client = new GoogleGenAI({ apiKey });

    const pager = await client.fileSearchStores.list();

    // Collect stores from pager
    const stores: StoreResponse[] = [];
    for await (const store of pager) {
      stores.push(store as StoreResponse);
    }

    return NextResponse.json({
      stores: stores.map((store) => ({
        name: store.name,
        displayName: store.displayName,
        createTime: store.createTime,
        updateTime: store.updateTime,
      })),
    });
  } catch (error) {
    console.error('List stores error:', error);
    return NextResponse.json(
      { error: { code: 'LIST_FAILED', message: 'Failed to list stores' } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = getApiKey(request);
    const { displayName } = await request.json();
    const client = new GoogleGenAI({ apiKey });

    const store = await client.fileSearchStores.create({
      config: displayName ? { displayName } : undefined,
    });

    return NextResponse.json({
      store: {
        name: store.name,
        displayName: store.displayName,
        createTime: store.createTime,
      },
    });
  } catch (error) {
    console.error('Create store error:', error);
    return NextResponse.json(
      { error: { code: 'CREATE_FAILED', message: 'Failed to create store' } },
      { status: 500 }
    );
  }
}
