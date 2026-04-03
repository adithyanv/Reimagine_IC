import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Handle multipart form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file size (limit to 100MB)
    const maxSize = 100 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds 100MB limit' },
        { status: 400 }
      );
    }

    // Generate mock response
    const fileId = `file_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Future:
    // const uploadService = new UploadService();
    // const result = await uploadService.uploadFile(file);

    return NextResponse.json({
      success: true,
      data: {
        fileId,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        uploadedDate: new Date().toISOString(),
        status: 'Uploaded',
        metadata: {
          documentType: 'Unknown',
          totalPages: null,
          language: 'en',
          confidence: 0.95,
        },
      },
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}
