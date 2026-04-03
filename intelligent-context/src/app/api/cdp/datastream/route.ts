import { NextRequest, NextResponse } from 'next/server';

const mockDataStreams = [
  {
    id: 'ds_001',
    name: 'Customer Data Import',
    description: 'Daily customer data from CRM',
    source: 'Salesforce CRM',
    destination: 'Individual__dlm',
    status: 'Active',
    recordCount: 1250000,
    lastRunDate: '2024-03-30T08:15:00Z',
    scheduleInterval: 'DAILY',
    nextRunDate: '2024-03-31T08:00:00Z',
    recordsProcessed: 45230,
    recordsFailed: 5,
    createdDate: '2024-01-15T10:30:00Z',
  },
  {
    id: 'ds_002',
    name: 'Order Data Pipeline',
    description: 'Real-time order streaming',
    source: 'E-Commerce Platform',
    destination: 'Order__dlm',
    status: 'Active',
    recordCount: 890000,
    lastRunDate: '2024-03-30T10:45:00Z',
    scheduleInterval: 'HOURLY',
    nextRunDate: '2024-03-30T11:00:00Z',
    recordsProcessed: 12450,
    recordsFailed: 0,
    createdDate: '2024-02-01T09:45:00Z',
  },
  {
    id: 'ds_003',
    name: 'Support Case Ingestion',
    description: 'Support cases from ticketing system',
    source: 'ServiceCloud',
    destination: 'Case__dlm',
    status: 'Active',
    recordCount: 156000,
    lastRunDate: '2024-03-30T09:30:00Z',
    scheduleInterval: 'EVERY_4_HOURS',
    nextRunDate: '2024-03-30T13:30:00Z',
    recordsProcessed: 320,
    recordsFailed: 2,
    createdDate: '2024-02-10T11:20:00Z',
  },
  {
    id: 'ds_004',
    name: 'Marketing Campaign Data',
    description: 'Campaign performance metrics',
    source: 'Marketing Cloud',
    destination: 'Campaign__dlm',
    status: 'Paused',
    recordCount: 3200,
    lastRunDate: '2024-03-28T14:20:00Z',
    scheduleInterval: 'WEEKLY',
    nextRunDate: '2024-04-06T14:00:00Z',
    recordsProcessed: 150,
    recordsFailed: 0,
    createdDate: '2024-02-15T13:00:00Z',
  },
];

export async function GET(request: NextRequest) {
  try {
    // Future: const streams = await dataStreamService.listDataStreams();
    return NextResponse.json({
      success: true,
      data: mockDataStreams,
      count: mockDataStreams.length,
    });
  } catch (error) {
    console.error('Error fetching data streams:', error);
    return NextResponse.json({
      success: true,
      data: mockDataStreams,
      count: mockDataStreams.length,
      note: 'Using mock data',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.name || !body.source || !body.destination) {
      return NextResponse.json(
        { success: false, error: 'name, source, and destination are required' },
        { status: 400 }
      );
    }

    // Future: const newStream = await dataStreamService.createDataStream(body);
    const newStream = {
      id: `ds_${Date.now()}`,
      ...body,
      status: 'Draft',
      recordCount: 0,
      recordsProcessed: 0,
      recordsFailed: 0,
      createdDate: new Date().toISOString(),
      scheduleInterval: body.scheduleInterval || 'DAILY',
    };

    return NextResponse.json({
      success: true,
      data: newStream,
    });
  } catch (error) {
    console.error('Error creating data stream:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create data stream' },
      { status: 500 }
    );
  }
}
