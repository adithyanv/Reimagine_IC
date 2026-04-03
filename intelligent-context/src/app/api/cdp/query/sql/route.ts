import { NextRequest, NextResponse } from 'next/server';

function extractTableName(sql: string): string {
  // Simple regex to extract table name from SELECT ... FROM
  const match = sql.match(/FROM\s+(\w+(?:__\w+)?)/i);
  return match ? match[1] : 'UnknownTable';
}

function generateMockRowsForTable(
  tableName: string,
  rowCount: number
): Record<string, any>[] {
  const rows = [];

  // Define realistic columns for common tables
  const tableSchemas: Record<string, string[]> = {
    Individual__dlm: ['ssot__Id__c', 'FirstName__c', 'LastName__c', 'Email__c', 'Phone__c', 'Status__c'],
    Account__dlm: ['ssot__Id__c', 'Name__c', 'Industry__c', 'Revenue__c', 'EmployeeCount__c', 'Status__c'],
    Order__dlm: ['ssot__Id__c', 'OrderNumber__c', 'OrderDate__c', 'TotalAmount__c', 'Status__c', 'CreatedDate'],
    OrderItem__dlm: ['ssot__Id__c', 'OrderId__c', 'ProductId__c', 'Quantity__c', 'UnitPrice__c', 'LineAmount__c'],
    Case__dlm: ['ssot__Id__c', 'CaseNumber__c', 'Subject__c', 'Status__c', 'Priority__c', 'CreatedDate'],
    Contact__dlm: ['ssot__Id__c', 'FirstName__c', 'LastName__c', 'Email__c', 'Phone__c', 'AccountId__c'],
  };

  const columns = tableSchemas[tableName] || ['Id', 'Name', 'Status', 'CreatedDate', 'Value'];

  // Generate mock data
  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'Robert', 'Emily', 'David', 'Lisa'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
  const statuses = ['Active', 'Inactive', 'Pending', 'Closed'];
  const industries = ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing'];

  for (let i = 0; i < rowCount; i++) {
    const row: Record<string, any> = {};

    columns.forEach((col) => {
      if (col.includes('Id') || col.includes('id')) {
        row[col] = `ID_${Math.floor(Math.random() * 1000000)}`;
      } else if (col.includes('FirstName')) {
        row[col] = firstNames[Math.floor(Math.random() * firstNames.length)];
      } else if (col.includes('LastName')) {
        row[col] = lastNames[Math.floor(Math.random() * lastNames.length)];
      } else if (col.includes('Email')) {
        row[col] = `user${i}@example.com`;
      } else if (col.includes('Phone')) {
        row[col] = `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`;
      } else if (col.includes('Amount') || col.includes('Revenue') || col.includes('Price')) {
        row[col] = Math.floor(Math.random() * 100000) / 100;
      } else if (col.includes('Status')) {
        row[col] = statuses[Math.floor(Math.random() * statuses.length)];
      } else if (col.includes('Industry')) {
        row[col] = industries[Math.floor(Math.random() * industries.length)];
      } else if (col.includes('Count') || col.includes('Quantity')) {
        row[col] = Math.floor(Math.random() * 1000);
      } else if (col.includes('Date')) {
        const days = Math.floor(Math.random() * 365);
        const date = new Date();
        date.setDate(date.getDate() - days);
        row[col] = date.toISOString().split('T')[0];
      } else if (col.includes('Number')) {
        row[col] = `NUM_${1000 + i}`;
      } else if (col.includes('Name')) {
        row[col] = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
      } else {
        row[col] = `Value_${i}`;
      }
    });

    rows.push(row);
  }

  return rows;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sql, dataspace, rowLimit = 5 } = body;

    if (!sql || typeof sql !== 'string') {
      return NextResponse.json(
        { success: false, error: 'sql parameter is required' },
        { status: 400 }
      );
    }

    // Extract table name for realistic mock data
    const tableName = extractTableName(sql);

    // Generate mock rows
    const mockRows = generateMockRowsForTable(tableName, Math.min(rowLimit, 5));

    // Get column names from first row
    const columns =
      mockRows.length > 0
        ? Object.keys(mockRows[0])
        : ['id', 'name', 'status', 'createdDate'];

    // Future: const result = await queryService.executeSql(sql, dataspace, rowLimit);

    return NextResponse.json({
      success: true,
      data: {
        queryId: `query_${Date.now()}`,
        columns,
        rows: mockRows,
        rowCount: mockRows.length,
        totalRowCount: Math.floor(Math.random() * 100000) + 1000,
        executionTime: Math.floor(Math.random() * 2000) + 100,
        status: 'COMPLETED',
      },
    });
  } catch (error) {
    console.error('Error executing SQL query:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to execute query' },
      { status: 500 }
    );
  }
}
