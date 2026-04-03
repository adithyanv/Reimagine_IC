import { NextRequest, NextResponse } from 'next/server';

interface ChunkRequest {
  fileId: string;
  strategy?: 'sentence' | 'paragraph' | 'token' | 'custom';
  chunkSize?: number;
  overlap?: number;
}

function generateMockChunks(fileId: string, count: number) {
  const sampleTexts = [
    'The customer purchased multiple items across different categories during the fiscal year.',
    'Revenue growth was driven by increased adoption in the enterprise segment.',
    'The data model includes relationships between customers, orders, and product information.',
    'Market analysis shows significant opportunities in emerging regions.',
    'Implementation requires careful planning and phased rollout to ensure data quality.',
    'Integration with existing systems will be accomplished through API connections.',
    'User training programs have been scheduled for Q2 and Q3.',
    'Performance metrics indicate a 40% improvement in query execution time.',
    'The semantic data model provides a unified view across all data sources.',
    'Governance policies ensure compliance with regulatory requirements.',
  ];

  const chunks = [];
  for (let i = 0; i < count; i++) {
    const text = sampleTexts[i % sampleTexts.length];
    chunks.push({
      id: `chunk_${fileId}_${i}`,
      fileId,
      text,
      startIndex: i * 250,
      endIndex: (i + 1) * 250,
      pageNumber: Math.floor(i / 3) + 1,
      tokenCount: text.split(/\s+/).length,
      metadata: {
        source: 'document',
        confidence: 0.92 + Math.random() * 0.08,
        language: 'en',
      },
    });
  }

  return chunks;
}

export async function POST(request: NextRequest) {
  try {
    const body: ChunkRequest = await request.json();

    if (!body.fileId) {
      return NextResponse.json(
        { success: false, error: 'fileId is required' },
        { status: 400 }
      );
    }

    // Generate mock chunks
    const mockChunks = generateMockChunks(body.fileId, 10);

    // Future:
    // const chunkingService = new ChunkingService();
    // const chunks = await chunkingService.previewChunks(
    //   body.fileId,
    //   body.strategy || 'paragraph',
    //   body.chunkSize || 1000,
    //   body.overlap || 100
    // );

    return NextResponse.json({
      success: true,
      data: {
        fileId: body.fileId,
        strategy: body.strategy || 'paragraph',
        chunkSize: body.chunkSize || 1000,
        overlap: body.overlap || 100,
        totalChunks: mockChunks.length,
        estimatedTokenCount: mockChunks.reduce((sum, c) => sum + c.tokenCount, 0),
        chunks: mockChunks,
      },
    });
  } catch (error) {
    console.error('Error generating chunk preview:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate chunk preview' },
      { status: 500 }
    );
  }
}
