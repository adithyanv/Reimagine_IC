import { NextRequest, NextResponse } from 'next/server';

const mockProfileMetadata = {
  profiles: [
    {
      name: 'Individual__dlm',
      label: 'Individual',
      description: 'Unified customer individual profile',
      recordCount: 1250000,
      fields: [
        {
          name: 'ssot__Id__c',
          label: 'Record ID',
          type: 'String',
          description: 'Unique identifier',
        },
        {
          name: 'FirstName__c',
          label: 'First Name',
          type: 'String',
          description: 'Individual first name',
        },
        {
          name: 'LastName__c',
          label: 'Last Name',
          type: 'String',
          description: 'Individual last name',
        },
        {
          name: 'Email__c',
          label: 'Email',
          type: 'Email',
          description: 'Primary email address',
        },
        {
          name: 'Phone__c',
          label: 'Phone',
          type: 'String',
          description: 'Primary phone number',
        },
        {
          name: 'Status__c',
          label: 'Status',
          type: 'Picklist',
          description: 'Current status',
        },
      ],
    },
    {
      name: 'Account__dlm',
      label: 'Account',
      description: 'Business account profile',
      recordCount: 45000,
      fields: [
        {
          name: 'ssot__Id__c',
          label: 'Record ID',
          type: 'String',
          description: 'Unique identifier',
        },
        {
          name: 'Name__c',
          label: 'Account Name',
          type: 'String',
          description: 'Name of the account',
        },
        {
          name: 'Industry__c',
          label: 'Industry',
          type: 'Picklist',
          description: 'Industry classification',
        },
        {
          name: 'Revenue__c',
          label: 'Annual Revenue',
          type: 'Currency',
          description: 'Annual revenue',
        },
        {
          name: 'EmployeeCount__c',
          label: 'Employee Count',
          type: 'Number',
          description: 'Number of employees',
        },
      ],
    },
  ],
};

export async function GET(request: NextRequest) {
  try {
    // Future: const metadata = await profileService.getProfileMetadata();
    return NextResponse.json({
      success: true,
      data: mockProfileMetadata,
    });
  } catch (error) {
    console.error('Error fetching profile metadata:', error);
    return NextResponse.json({
      success: true,
      data: mockProfileMetadata,
      note: 'Using mock data',
    });
  }
}
