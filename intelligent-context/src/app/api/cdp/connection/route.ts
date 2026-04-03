import { NextRequest, NextResponse } from 'next/server';

const mockConnections = [
  {
    id: 'conn_001',
    name: 'Salesforce CRM',
    type: 'SalesforceOAuth',
    status: 'Connected',
    connectorType: 'Salesforce',
    endpoint: 'https://your-org.salesforce.com',
    username: 'admin@company.com',
    lastConnectedDate: '2024-03-30T10:15:00Z',
    createdDate: '2024-01-15T10:30:00Z',
  },
  {
    id: 'conn_002',
    name: 'E-Commerce DB',
    type: 'DatabaseJdbc',
    status: 'Connected',
    connectorType: 'PostgreSQL',
    endpoint: 'pg://ecommerce.db.example.com:5432/orders',
    lastConnectedDate: '2024-03-30T08:30:00Z',
    createdDate: '2024-02-01T09:45:00Z',
  },
  {
    id: 'conn_003',
    name: 'Google Analytics',
    type: 'OAuth',
    status: 'Connected',
    connectorType: 'GoogleAnalytics',
    endpoint: 'https://www.googleapis.com/analytics/v3',
    lastConnectedDate: '2024-03-29T15:00:00Z',
    createdDate: '2024-02-15T13:00:00Z',
  },
  {
    id: 'conn_004',
    name: 'Slack Integration',
    type: 'OAuth',
    status: 'Disconnected',
    connectorType: 'Slack',
    endpoint: 'https://slack.com/api',
    lastConnectedDate: '2024-03-25T12:00:00Z',
    createdDate: '2024-03-01T14:20:00Z',
  },
  {
    id: 'conn_005',
    name: 'AWS S3',
    type: 'AwsAccessKey',
    status: 'Connected',
    connectorType: 'AWS',
    endpoint: 's3://data-bucket/uploads',
    lastConnectedDate: '2024-03-30T09:45:00Z',
    createdDate: '2024-03-10T11:00:00Z',
  },
];

const mockConnectorTypes = [
  {
    name: 'Salesforce',
    type: 'SalesforceOAuth',
    description: 'Salesforce CRM connector',
    category: 'CRM',
    supportsOAuth: true,
  },
  {
    name: 'PostgreSQL',
    type: 'DatabaseJdbc',
    description: 'PostgreSQL database connector',
    category: 'Database',
    supportsOAuth: false,
  },
  {
    name: 'MySQL',
    type: 'DatabaseJdbc',
    description: 'MySQL database connector',
    category: 'Database',
    supportsOAuth: false,
  },
  {
    name: 'Google Analytics',
    type: 'OAuth',
    description: 'Google Analytics 4 connector',
    category: 'Analytics',
    supportsOAuth: true,
  },
  {
    name: 'AWS',
    type: 'AwsAccessKey',
    description: 'Amazon Web Services connector',
    category: 'Cloud',
    supportsOAuth: false,
  },
];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');

    // Future: const connections = await connectionService.listConnections();
    // Future: const connectors = await connectionService.listConnectorTypes();

    let data: any = {
      connections: mockConnections,
      connectorTypes: mockConnectorTypes,
    };

    if (type === 'connectors') {
      data = mockConnectorTypes;
    } else if (type === 'connections') {
      data = mockConnections;
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error fetching connections:', error);
    return NextResponse.json({
      success: true,
      data: {
        connections: mockConnections,
        connectorTypes: mockConnectorTypes,
      },
      note: 'Using mock data',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || !body.type) {
      return NextResponse.json(
        { success: false, error: 'name and type are required' },
        { status: 400 }
      );
    }

    // Future: const newConnection = await connectionService.createConnection(body);
    const newConnection = {
      id: `conn_${Date.now()}`,
      ...body,
      status: 'Draft',
      createdDate: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: newConnection,
    });
  } catch (error) {
    console.error('Error creating connection:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create connection' },
      { status: 500 }
    );
  }
}
