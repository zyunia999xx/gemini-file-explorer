import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(request: NextRequest) {
  try {
    const { apiKey } = await request.json();

    if (!apiKey || apiKey.length < 20) {
      return NextResponse.json({ valid: false, error: 'Invalid API key format' });
    }

    const client = new GoogleGenAI({ apiKey });

    // Test the API key by listing stores
    await client.fileSearchStores.list();

    return NextResponse.json({ valid: true });
  } catch (error) {
    console.error('API key validation error:', error);
    return NextResponse.json({
      valid: false,
      error: 'Invalid API key or API access denied'
    });
  }
}
