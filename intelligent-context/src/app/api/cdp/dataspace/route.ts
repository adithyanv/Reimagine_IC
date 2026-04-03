import { NextRequest, NextResponse } from 'next/server';

const mockDataspaces = [
  {
    name: 'default',
    label: 'Default',
    description: 'Default data space for all entities',
    status: 'Active',
    createdDate: '2024-01-01T00:00:00Z',
    recordCount: 5000000,
  },
  {
    name: 'marketing',
    label: 'Marketing',
    description: 'Marketing and campaign data space',
    status: 'Active',
    createdDate: '2024-02-15T10:30:00Z',
    recordCount: 250000,
  },
];

export async function GET(request: NextRequest) {
  try {
    // Future: const dataspaces = await dataspaceService.listDataspaces();
    return NextResponse.json({
      success: true,
      data: mockDataspaces,
      count: mockDataspaces.length,
    });
  } catch (error) {
    console.error('Error fetching dataspaces:', error);
    return NextResponse.json({
      success: true,
      data: mockDataspaces,
      count: mockDataspaces.length,
      note: 'Using mock data',
    });
  }
}
