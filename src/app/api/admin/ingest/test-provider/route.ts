import { NextResponse } from 'next/server';
import { requireAdminUser } from '@/lib/admin/auth';
import { PROVIDERS } from '@/lib/ingest/providers';

export async function POST(request: Request) {
  try {
    // Basic auth check
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.INGEST_SECRET}`) {
      // Fallback to cookie auth for dashboard requests
      try {
        await requireAdminUser();
      } catch {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const { provider: providerId } = await request.json();
    if (!providerId) {
      return NextResponse.json({ error: 'Missing provider ID in request body' }, { status: 400 });
    }

    const provider = PROVIDERS.find((p) => p.id === providerId);
    if (!provider) {
      return NextResponse.json({ error: `Provider '${providerId}' not found in registry.` }, { status: 404 });
    }

    if (!provider.enabled) {
      return NextResponse.json({ error: `Provider '${providerId}' is disabled in configuration.` }, { status: 400 });
    }

    if (provider.requiresApiKey && !provider.hasApiKey) {
      return NextResponse.json({ error: `Provider '${providerId}' is missing its required API key.` }, { status: 400 });
    }

    const startTime = Date.now();
    const result = await provider.fetch();
    const durationMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      provider: provider.id,
      durationMs,
      fetchedCount: result.items.length,
      error: result.error,
      sampleItems: result.items.slice(0, 3).map((item) => ({
        title: item.title,
        url: item.url,
        publishedAt: item.publishedAt,
        sourceName: item.sourceName,
        imageUrl: item.imageUrl,
        rawProvider: item.rawProvider,
      })),
      rawResponseSize: JSON.stringify(result).length,
    });
  } catch (error: unknown) {
    console.error('Provider test error:', error);
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: 'Internal server error during provider test', message: msg },
      { status: 500 }
    );
  }
}
