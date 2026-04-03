import { NextRequest, NextResponse } from 'next/server';

interface RouteParams {
  params: {
    name: string;
  };
}

const mockCIDetail = (name: string) => ({
  id: `ci_${name}`,
  apiName: name,
  displayName: name.replace(/__cio$/, '').replace(/_/g, ' '),
  description: `Calculated insight for ${name}`,
  definitionType: 'CALCULATED_METRIC',
  expression: 'SUM(Order.TotalAmount__c)',
  status: 'Active',
  publishScheduleInterval: 'SYSTEM_MANAGED',
  createdDate: '2024-01-20T10:30:00Z',
  lastModifiedDate: '2024-03-15T14:20:00Z',
  recordCount: 1250000,
  dimensions: [
    {
      name: 'Order.Status__c',
      label: 'Order Status',
      type: 'String',
    },
    {
      name: 'Order.CreatedDate',
      label: 'Order Date',
      type: 'DateTime',
    },
  ],
  measures: [
    {
      name: 'Order.TotalAmount__c',
      label: 'Total Amount',
      type: 'Currency',
      aggregationType: 'SUM',
    },
  ],
});

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { name } = params;

    // Future: const ci = await ciService.getCalculatedInsight(name);
    const ci = mockCIDetail(name);

    return NextResponse.json({
      success: true,
      data: ci,
    });
  } catch (error) {
    console.error('Error fetching calculated insight:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch calculated insight' },
      { status: 500 }
    );
  }
}
