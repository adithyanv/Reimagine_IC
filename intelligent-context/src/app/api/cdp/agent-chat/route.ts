import { NextRequest, NextResponse } from 'next/server';

interface AgentChatRequest {
  message: string;
  pipelineId?: string;
  conversationId?: string;
}

interface RetrievedChunk {
  id: string;
  text: string;
  relevanceScore: number;
  source: string;
  metadata: Record<string, any>;
}

function generateMockRetrievedChunks(): RetrievedChunk[] {
  const chunks = [
    {
      id: 'chunk_001',
      text: 'The Individual DMO contains fields for customer identity including FirstName__c, LastName__c, Email__c, and Phone__c. It serves as the core profile for all customer interactions.',
      relevanceScore: 0.94,
      source: 'Individual__dlm documentation',
      metadata: { pageNumber: 3, confidence: 0.95 },
    },
    {
      id: 'chunk_002',
      text: 'Data pipelines can be configured with multiple connectors including Salesforce, PostgreSQL, MySQL, and Google Analytics. Each connector requires appropriate credentials and endpoint configuration.',
      relevanceScore: 0.88,
      source: 'Connection setup guide',
      metadata: { pageNumber: 12, confidence: 0.92 },
    },
    {
      id: 'chunk_003',
      text: 'Calculated Insights (CIs) are defined using Data Cloud SQL expressions. Common aggregations include SUM, COUNT, AVG, MIN, and MAX. CI results are automatically indexed and available for segmentation.',
      relevanceScore: 0.82,
      source: 'Calculated Insights reference',
      metadata: { pageNumber: 18, confidence: 0.89 },
    },
  ];

  return chunks;
}

function generateAgentResponse(userMessage: string): string {
  const messageLC = userMessage.toLowerCase();

  if (messageLC.includes('dmo') || messageLC.includes('data model')) {
    return 'A Data Model Object (DMO) is a unified representation of an entity in your data model. DMOs like Individual__dlm serve as the core profile for customers and can have multiple fields like FirstName__c, Email__c, and Status__c. You can create, update, and delete DMOs through the API endpoints.';
  }

  if (messageLC.includes('query') || messageLC.includes('sql')) {
    return 'You can execute SQL queries against your data using the /api/cdp/query/sql endpoint. The API accepts a SQL string and optional parameters like dataspace and rowLimit. It returns structured results with columns and rows that you can use for analysis and reporting.';
  }

  if (messageLC.includes('segment')) {
    return 'Segments allow you to partition your customer base based on specific criteria. They can be created with filters on calculated insights or direct field values. Segments are typically published on a schedule (Daily, Weekly, etc.) and are useful for targeted marketing campaigns.';
  }

  if (messageLC.includes('pipeline') || messageLC.includes('data stream')) {
    return 'Data streams (or pipelines) define how data flows from source systems into your data model. You can configure them with schedules, transformations, and validations. Common sources include Salesforce, databases, and file uploads.';
  }

  if (messageLC.includes('calculated insight') || messageLC.includes('ci')) {
    return 'Calculated Insights are derived metrics created using SQL expressions. They enable you to compute aggregate values like revenue totals, customer counts, or average order values. CIs must be published before they can be used in segments.';
  }

  // Default response
  return 'I can help you with information about Data Cloud components including DMOs, data streams, calculated insights, segments, queries, and more. What would you like to know?';
}

export async function POST(request: NextRequest) {
  try {
    const body: AgentChatRequest = await request.json();

    if (!body.message || typeof body.message !== 'string') {
      return NextResponse.json(
        { success: false, error: 'message is required' },
        { status: 400 }
      );
    }

    // Future:
    // const agentService = new AgentService();
    // const response = await agentService.chat(
    //   body.message,
    //   body.pipelineId,
    //   body.conversationId
    // );

    const answer = generateAgentResponse(body.message);
    const retrievedChunks = generateMockRetrievedChunks();

    return NextResponse.json({
      success: true,
      data: {
        conversationId:
          body.conversationId || `conv_${Date.now()}`,
        userMessage: body.message,
        agentResponse: {
          answer,
          confidence: 0.92,
          sources: retrievedChunks.length,
        },
        retrievedChunks: retrievedChunks.map((chunk) => ({
          ...chunk,
          relevanceScore: Number(chunk.relevanceScore.toFixed(2)),
        })),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error in agent chat:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
