import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

function getApiKey(request: NextRequest): string {
  const apiKey = request.headers.get('x-api-key');
  if (!apiKey) {
    throw new Error('API key is required');
  }
  return apiKey;
}

interface GroundingChunk {
  retrievedContext?: {
    title?: string;
    uri?: string;
  };
}

interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
}

interface Candidate {
  groundingMetadata?: GroundingMetadata;
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = getApiKey(request);
    const { storeId, query, model = 'gemini-2.0-flash', systemPrompt } = await request.json();

    if (!storeId || !query) {
      return NextResponse.json(
        { error: { code: 'INVALID_REQUEST', message: 'storeId and query are required' } },
        { status: 400 }
      );
    }

    const client = new GoogleGenAI({ apiKey });
    const storeName = `fileSearchStores/${storeId}`;

    const response = await client.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: query }] }],
      config: {
        tools: [
          {
            fileSearch: {
              fileSearchStoreNames: [storeName],
            },
          },
        ],
        systemInstruction: systemPrompt || 'Answer questions based on the provided documents. Cite relevant sections directly.',
      },
    });

    const answer = response.text || '';

    // Extract citations from grounding metadata
    const citations: { title: string; uri?: string }[] = [];
    const candidates = response.candidates as Candidate[] | undefined;
    const groundingMetadata = candidates?.[0]?.groundingMetadata;

    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks) {
        if (chunk.retrievedContext) {
          citations.push({
            title: chunk.retrievedContext.title || 'Unknown',
            uri: chunk.retrievedContext.uri,
          });
        }
      }
    }

    return NextResponse.json({
      answer,
      citations,
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: { code: 'SEARCH_FAILED', message: 'Failed to perform search' } },
      { status: 500 }
    );
  }
}
