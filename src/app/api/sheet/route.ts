import { NextResponse } from 'next/server';
import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';

export async function POST(request: Request) {
  try {
    const { deviceId } = await request.json();

    if (!deviceId) {
      return NextResponse.json(
        { message: 'Mã thiết bị không hợp lệ' },
        { status: 400 }
      );
    }

    const { GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_ID } = process.env;

    if (!GOOGLE_SERVICE_ACCOUNT_EMAIL || !GOOGLE_PRIVATE_KEY || !GOOGLE_SHEET_ID) {
      console.error('Thiếu cấu hình biến môi trường cho Google Sheets');
      return NextResponse.json(
        { message: 'Lỗi cấu hình server. Vui lòng liên hệ Admin.' },
        { status: 500 }
      );
    }

    // Initialize auth - see https://theoephraim.github.io/node-google-spreadsheet/#/guides/authentication
    const serviceAccountAuth = new JWT({
      email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      scopes: [
        'https://www.googleapis.com/auth/spreadsheets',
      ],
    });

    const doc = new GoogleSpreadsheet(GOOGLE_SHEET_ID, serviceAccountAuth);
    
    // Load document properties and worksheets
    await doc.loadInfo(); 
    
    // Get the first sheet
    const sheet = doc.sheetsByIndex[0]; 

    // Append a row
    // Column headers should match or we can use an array
    // Giả sử Cột A là "Mã hàng thiết bị"
    await sheet.addRow([deviceId]);

    return NextResponse.json({ success: true, message: 'Đã thêm thành công' }, { status: 200 });
  } catch (error: any) {
    console.error('Lỗi khi ghi vào Google Sheet:', error);
    return NextResponse.json(
      { message: 'Lỗi khi ghi dữ liệu: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
