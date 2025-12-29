import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { writeFile, unlink } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';

function getApiKey(request: NextRequest): string {
  const apiKey = request.headers.get('x-api-key');
  if (!apiKey) {
    throw new Error('API key is required');
  }
  return apiKey;
}

interface DocumentResponse {
  name?: string;
  displayName?: string;
  state?: string;
  sizeBytes?: number | string;
  mimeType?: string;
  createTime?: string;
  updateTime?: string;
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
    const pager = await client.fileSearchStores.documents.list({
      parent: storeName,
    });

    // Collect documents from pager
    const documents: DocumentResponse[] = [];
    for await (const doc of pager) {
      documents.push(doc as DocumentResponse);
    }

    return NextResponse.json({
      files: documents.map((doc: DocumentResponse) => ({
        name: doc.name,
        displayName: doc.displayName,
        state: doc.state || 'STATE_UNSPECIFIED',
        sizeBytes: doc.sizeBytes,
        mimeType: doc.mimeType,
        createTime: doc.createTime,
        updateTime: doc.updateTime,
      })),
    });
  } catch (error) {
    console.error('List files error:', error);
    return NextResponse.json(
      { error: { code: 'LIST_FAILED', message: 'Failed to list files' } },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ storeId: string }> }
) {
  let tempFilePath: string | null = null;

  try {
    const apiKey = getApiKey(request);
    const { storeId } = await params;
    const client = new GoogleGenAI({ apiKey });

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const displayName = formData.get('displayName') as string | null;

    if (!file) {
      return NextResponse.json(
        { error: { code: 'NO_FILE', message: 'No file provided' } },
        { status: 400 }
      );
    }

    // Check file size (100MB limit)
    const MAX_SIZE = 100 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: { code: 'FILE_TOO_LARGE', message: 'File exceeds 100MB limit' } },
        { status: 400 }
      );
    }

    // Save file temporarily
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    tempFilePath = join(tmpdir(), `upload-${Date.now()}-${file.name}`);
    await writeFile(tempFilePath, buffer);

    const storeName = `fileSearchStores/${storeId}`;

    // Upload to file search store
    const operation = await client.fileSearchStores.uploadToFileSearchStore({
      fileSearchStoreName: storeName,
      file: tempFilePath,
      config: {
        displayName: displayName || file.name,
      },
    });

    // Clean up temp file
    await unlink(tempFilePath);
    tempFilePath = null;

    return NextResponse.json({
      operationName: operation.name,
      done: operation.done,
    });
  } catch (error) {
    // Clean up temp file on error
    if (tempFilePath) {
      try {
        await unlink(tempFilePath);
      } catch {
        // Ignore cleanup errors
      }
    }
    console.error('Upload file error:', error);
    return NextResponse.json(
      { error: { code: 'UPLOAD_FAILED', message: 'Failed to upload file' } },
      { status: 500 }
    );
  }
}
