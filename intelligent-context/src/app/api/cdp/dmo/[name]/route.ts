import { NextRequest, NextResponse } from 'next/server';

interface RouteParams {
  params: {
    name: string;
  };
}

const mockDMODetail = (name: string) => ({
  id: `dmo_${name}`,
  name,
  label: name.replace(/__dlm$/, '').replace(/_/g, ' '),
  description: `Detail for ${name}`,
  category: 'Profile',
  recordCount: 1250000,
  createdDate: '2024-01-15T10:30:00Z',
  lastModifiedDate: '2024-03-20T14:45:00Z',
  status: 'Active',
  fields: [
    {
      name: 'ssot__Id__c',
      label: 'Record ID',
      type: 'String',
      length: 18,
      required: true,
      unique: true,
      description: 'Unique identifier',
    },
    {
      name: 'FirstName__c',
      label: 'First Name',
      type: 'String',
      length: 100,
      required: false,
      description: 'First name of the individual',
    },
    {
      name: 'LastName__c',
      label: 'Last Name',
      type: 'String',
      length: 100,
      required: true,
      description: 'Last name of the individual',
    },
    {
      name: 'Email__c',
      label: 'Email',
      type: 'Email',
      length: 255,
      required: false,
      description: 'Primary email address',
    },
    {
      name: 'Phone__c',
      label: 'Phone',
      type: 'String',
      length: 20,
      required: false,
      description: 'Primary phone number',
    },
    {
      name: 'Status__c',
      label: 'Status',
      type: 'Picklist',
      required: false,
      picklistValues: ['Active', 'Inactive', 'Pending'],
      description: 'Current status',
    },
    {
      name: 'CreatedDate',
      label: 'Created Date',
      type: 'DateTime',
      required: true,
      description: 'Record creation date',
    },
    {
      name: 'ModifiedDate',
      label: 'Modified Date',
      type: 'DateTime',
      required: true,
      description: 'Last modification date',
    },
    {
      name: 'Company__c',
      label: 'Company',
      type: 'String',
      length: 100,
      required: false,
      description: 'Associated company',
    },
    {
      name: 'CustomerLifetimeValue__c',
      label: 'Customer Lifetime Value',
      type: 'Currency',
      required: false,
      precision: 12,
      scale: 2,
      description: 'Total lifetime value',
    },
  ],
});

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { name } = params;

    // Future: const dmo = await dmoService.getDMO(name);
    const dmo = mockDMODetail(name);

    return NextResponse.json({
      success: true,
      data: dmo,
    });
  } catch (error) {
    console.error('Error fetching DMO detail:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch DMO' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { name } = params;
    const body = await request.json();

    // Future: const updated = await dmoService.updateDMO(name, body);
    const updated = {
      ...mockDMODetail(name),
      ...body,
      lastModifiedDate: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error('Error updating DMO:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update DMO' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { name } = params;

    // Future: await dmoService.deleteDMO(name);

    return NextResponse.json({
      success: true,
      message: `DMO '${name}' deleted successfully`,
    });
  } catch (error) {
    console.error('Error deleting DMO:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete DMO' },
      { status: 500 }
    );
  }
}
