import { NextRequest, NextResponse } from 'next/server';

interface RouteParams {
  params: {
    model: string;
  };
}

function generateMockProfileRecords(
  model: string,
  count: number
): Record<string, any>[] {
  const records = [];
  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'Robert', 'Emily', 'David', 'Lisa'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
  const companies = ['Acme Corp', 'TechNova', 'Global Solutions', 'Innovation Labs', 'Future Systems'];
  const statuses = ['Active', 'Inactive', 'Prospect', 'Churned'];

  for (let i = 0; i < count; i++) {
    if (model === 'Individual__dlm') {
      records.push({
        ssot__Id__c: `IND_${1000 + i}`,
        FirstName__c: firstNames[Math.floor(Math.random() * firstNames.length)],
        LastName__c: lastNames[Math.floor(Math.random() * lastNames.length)],
        Email__c: `user${i}@example.com`,
        Phone__c: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        Status__c: statuses[Math.floor(Math.random() * statuses.length)],
        Company__c: companies[Math.floor(Math.random() * companies.length)],
        CreatedDate: new Date(Date.now() - Math.random() * 31536000000).toISOString(),
        LastModifiedDate: new Date(Date.now() - Math.random() * 2592000000).toISOString(),
      });
    } else if (model === 'Account__dlm') {
      records.push({
        ssot__Id__c: `ACC_${1000 + i}`,
        Name__c: `${companies[Math.floor(Math.random() * companies.length)]} ${i}`,
        Industry__c: ['Technology', 'Finance', 'Healthcare', 'Retail'][Math.floor(Math.random() * 4)],
        Revenue__c: Math.floor(Math.random() * 100000000) + 1000000,
        EmployeeCount__c: Math.floor(Math.random() * 10000) + 10,
        Status__c: statuses[Math.floor(Math.random() * statuses.length)],
        CreatedDate: new Date(Date.now() - Math.random() * 31536000000).toISOString(),
        LastModifiedDate: new Date(Date.now() - Math.random() * 2592000000).toISOString(),
      });
    }
  }

  return records;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { model } = params;
    const body = await request.json();
    const { limit = 5, offset = 0, filters } = body;

    // Validate model
    const validModels = ['Individual__dlm', 'Account__dlm', 'Contact__dlm'];
    if (!validModels.includes(model)) {
      return NextResponse.json(
        { success: false, error: `Invalid model: ${model}` },
        { status: 400 }
      );
    }

    // Future: const records = await profileService.queryProfile(model, { limit, offset, filters });
    const mockRecords = generateMockProfileRecords(model, Math.min(limit, 5));

    return NextResponse.json({
      success: true,
      data: {
        model,
        records: mockRecords,
        recordCount: mockRecords.length,
        totalCount: Math.floor(Math.random() * 100000) + 1000,
        offset,
        limit,
      },
    });
  } catch (error) {
    console.error('Error querying profile:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to query profile' },
      { status: 500 }
    );
  }
}
