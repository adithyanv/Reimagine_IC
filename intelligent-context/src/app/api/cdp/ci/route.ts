import { NextRequest, NextResponse } from 'next/server';

const mockCalculatedInsights = [
  {
    id: 'ci_001',
    apiName: 'TotalRevenue__cio',
    displayName: 'Total Revenue',
    description: 'Total revenue by customer',
    definitionType: 'CALCULATED_METRIC',
    expression: 'SUM(Order.TotalAmount__c)',
    status: 'Active',
    createdDate: '2024-01-20T10:30:00Z',
    lastModifiedDate: '2024-03-15T14:20:00Z',
    recordCount: 1250000,
    dimensions: ['Order.Status__c', 'Order.CreatedDate'],
    measures: ['Order.TotalAmount__c'],
  },
  {
    id: 'ci_002',
    apiName: 'AverageOrderValue__cio',
    displayName: 'Average Order Value',
    description: 'Average order value by region',
    definitionType: 'CALCULATED_METRIC',
    expression: 'AVG(Order.TotalAmount__c)',
    status: 'Active',
    createdDate: '2024-02-05T09:15:00Z',
    lastModifiedDate: '2024-03-10T11:45:00Z',
    recordCount: 890000,
    dimensions: ['Individual.Region__c'],
    measures: ['Order.TotalAmount__c'],
  },
  {
    id: 'ci_003',
    apiName: 'CustomerCount__cio',
    displayName: 'Active Customer Count',
    description: 'Count of active customers',
    definitionType: 'CALCULATED_METRIC',
    expression: 'COUNT(DISTINCT Individual.ssot__Id__c)',
    status: 'Draft',
    createdDate: '2024-03-01T13:30:00Z',
    lastModifiedDate: '2024-03-28T16:00:00Z',
    recordCount: 0,
    dimensions: ['Individual.Status__c'],
    measures: [],
  },
];

export async function GET(request: NextRequest) {
  try {
    // Future: const cis = await ciService.listCalculatedInsights();
    return NextResponse.json({
      success: true,
      data: mockCalculatedInsights,
      count: mockCalculatedInsights.length,
    });
  } catch (error) {
    console.error('Error fetching calculated insights:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch calculated insights',
      data: mockCalculatedInsights,
      count: mockCalculatedInsights.length,
      note: 'Using mock data as fallback',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.apiName || !body.displayName || !body.expression) {
      return NextResponse.json(
        {
          success: false,
          error: 'apiName, displayName, and expression are required',
        },
        { status: 400 }
      );
    }

    // Future: const newCI = await ciService.createCalculatedInsight(body);
    const newCI = {
      id: `ci_${Date.now()}`,
      ...body,
      status: 'Draft',
      createdDate: new Date().toISOString(),
      recordCount: 0,
      dimensions: body.dimensions || [],
      measures: body.measures || [],
    };

    return NextResponse.json({
      success: true,
      data: newCI,
    });
  } catch (error) {
    console.error('Error creating calculated insight:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create calculated insight' },
      { status: 500 }
    );
  }
}
