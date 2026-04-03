import { NextRequest, NextResponse } from 'next/server';

const mockEntities = [
  {
    name: 'Individual__dlm',
    label: 'Individual',
    category: 'Profile',
    fieldCount: 24,
    recordCount: 1250000,
  },
  {
    name: 'Account__dlm',
    label: 'Account',
    category: 'Profile',
    fieldCount: 18,
    recordCount: 45000,
  },
  {
    name: 'Contact__dlm',
    label: 'Contact',
    category: 'Profile',
    fieldCount: 16,
    recordCount: 320000,
  },
  {
    name: 'Order__dlm',
    label: 'Order',
    category: 'Transactional',
    fieldCount: 14,
    recordCount: 890000,
  },
  {
    name: 'OrderItem__dlm',
    label: 'Order Item',
    category: 'Transactional',
    fieldCount: 12,
    recordCount: 2100000,
  },
  {
    name: 'Case__dlm',
    label: 'Case',
    category: 'Transactional',
    fieldCount: 22,
    recordCount: 156000,
  },
  {
    name: 'Campaign__dlm',
    label: 'Campaign',
    category: 'Marketing',
    fieldCount: 11,
    recordCount: 3200,
  },
  {
    name: 'Lead__dlm',
    label: 'Lead',
    category: 'Marketing',
    fieldCount: 19,
    recordCount: 78000,
  },
  {
    name: 'Opportunity__dlm',
    label: 'Opportunity',
    category: 'Sales',
    fieldCount: 20,
    recordCount: 34500,
  },
  {
    name: 'Asset__dlm',
    label: 'Asset',
    category: 'Product',
    fieldCount: 13,
    recordCount: 420000,
  },
];

export async function GET(request: NextRequest) {
  try {
    // For now, always return mock data
    // In future, this would call: const entities = await metadataService.listEntities();
    return NextResponse.json({
      success: true,
      data: mockEntities,
      count: mockEntities.length,
    });
  } catch (error) {
    console.error('Error fetching metadata:', error);
    // Return mock data as fallback
    return NextResponse.json({
      success: true,
      data: mockEntities,
      count: mockEntities.length,
      note: 'Using mock data due to service unavailability',
    });
  }
}
