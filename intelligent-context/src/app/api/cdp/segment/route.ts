import { NextRequest, NextResponse } from 'next/server';

const mockSegments = [
  {
    id: 'seg_001',
    apiName: 'HighValueCustomers__segment',
    displayName: 'High Value Customers',
    description: 'Customers with LTV > $50,000',
    segmentOnApiName: 'Individual__dlm',
    memberCount: 12450,
    status: 'Active',
    publishSchedule: 'TwentyFour',
    createdDate: '2024-01-20T10:30:00Z',
    lastModifiedDate: '2024-03-20T14:15:00Z',
    lastPublishedDate: '2024-03-30T08:00:00Z',
  },
  {
    id: 'seg_002',
    apiName: 'InactiveCustomers__segment',
    displayName: 'Inactive Customers',
    description: 'No purchase in last 90 days',
    segmentOnApiName: 'Individual__dlm',
    memberCount: 23680,
    status: 'Active',
    publishSchedule: 'TwentyFour',
    createdDate: '2024-02-10T09:15:00Z',
    lastModifiedDate: '2024-03-15T11:30:00Z',
    lastPublishedDate: '2024-03-30T08:05:00Z',
  },
  {
    id: 'seg_003',
    apiName: 'RecentSignups__segment',
    displayName: 'Recent Signups',
    description: 'Customers who joined in last 30 days',
    segmentOnApiName: 'Individual__dlm',
    memberCount: 3420,
    status: 'Draft',
    publishSchedule: 'NoRefresh',
    createdDate: '2024-03-25T14:45:00Z',
    lastModifiedDate: '2024-03-28T16:20:00Z',
    lastPublishedDate: null,
  },
];

export async function GET(request: NextRequest) {
  try {
    // Future: const segments = await segmentService.listSegments();
    return NextResponse.json({
      success: true,
      data: mockSegments,
      count: mockSegments.length,
    });
  } catch (error) {
    console.error('Error fetching segments:', error);
    return NextResponse.json({
      success: true,
      data: mockSegments,
      count: mockSegments.length,
      note: 'Using mock data',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.displayName || !body.segmentOnApiName) {
      return NextResponse.json(
        {
          success: false,
          error: 'displayName and segmentOnApiName are required',
        },
        { status: 400 }
      );
    }

    // Future: const newSegment = await segmentService.createSegment(body);
    const newSegment = {
      id: `seg_${Date.now()}`,
      apiName: body.displayName
        .replace(/\s+/g, '')
        .concat('__segment'),
      ...body,
      status: 'Draft',
      memberCount: 0,
      createdDate: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: newSegment,
    });
  } catch (error) {
    console.error('Error creating segment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create segment' },
      { status: 500 }
    );
  }
}
