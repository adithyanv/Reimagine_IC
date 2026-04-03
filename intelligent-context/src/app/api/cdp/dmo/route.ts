import { NextRequest, NextResponse } from 'next/server';

const mockDMOs = [
  {
    id: 'dmo_001',
    name: 'Individual__dlm',
    label: 'Individual',
    description: 'Unified individual profile',
    category: 'Profile',
    recordCount: 1250000,
    createdDate: '2024-01-15T10:30:00Z',
    status: 'Active',
  },
  {
    id: 'dmo_002',
    name: 'Account__dlm',
    label: 'Account',
    description: 'Business account information',
    category: 'Profile',
    recordCount: 45000,
    createdDate: '2024-01-15T10:30:00Z',
    status: 'Active',
  },
  {
    id: 'dmo_003',
    name: 'Contact__dlm',
    label: 'Contact',
    description: 'Contact person information',
    category: 'Profile',
    recordCount: 320000,
    createdDate: '2024-01-20T14:15:00Z',
    status: 'Active',
  },
  {
    id: 'dmo_004',
    name: 'Order__dlm',
    label: 'Order',
    description: 'Customer orders',
    category: 'Transactional',
    recordCount: 890000,
    createdDate: '2024-02-01T09:45:00Z',
    status: 'Active',
  },
  {
    id: 'dmo_005',
    name: 'OrderItem__dlm',
    label: 'Order Item',
    description: 'Items within orders',
    category: 'Transactional',
    recordCount: 2100000,
    createdDate: '2024-02-01T09:45:00Z',
    status: 'Active',
  },
  {
    id: 'dmo_006',
    name: 'Case__dlm',
    label: 'Case',
    description: 'Support cases and tickets',
    category: 'Transactional',
    recordCount: 156000,
    createdDate: '2024-02-10T11:20:00Z',
    status: 'Active',
  },
  {
    id: 'dmo_007',
    name: 'Campaign__dlm',
    label: 'Campaign',
    description: 'Marketing campaigns',
    category: 'Marketing',
    recordCount: 3200,
    createdDate: '2024-02-15T13:00:00Z',
    status: 'Active',
  },
  {
    id: 'dmo_008',
    name: 'Opportunity__dlm',
    label: 'Opportunity',
    description: 'Sales opportunities',
    category: 'Sales',
    recordCount: 34500,
    createdDate: '2024-02-20T15:30:00Z',
    status: 'Active',
  },
];

export async function GET(request: NextRequest) {
  try {
    // Future: const dmos = await dmoService.listDMOs();
    return NextResponse.json({
      success: true,
      data: mockDMOs,
      count: mockDMOs.length,
    });
  } catch (error) {
    console.error('Error fetching DMOs:', error);
    return NextResponse.json({
      success: true,
      data: mockDMOs,
      count: mockDMOs.length,
      note: 'Using mock data',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.name || !body.label) {
      return NextResponse.json(
        { success: false, error: 'name and label are required' },
        { status: 400 }
      );
    }

    // Future: const newDMO = await dmoService.createDMO(body);
    const newDMO = {
      id: `dmo_${Date.now()}`,
      ...body,
      recordCount: 0,
      createdDate: new Date().toISOString(),
      status: 'Draft',
    };

    return NextResponse.json({
      success: true,
      data: newDMO,
    });
  } catch (error) {
    console.error('Error creating DMO:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create DMO' },
      { status: 500 }
    );
  }
}
