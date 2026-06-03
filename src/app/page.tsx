'use client';

import { useState, useRef, useCallback } from 'react';
import QrScanner from '@/components/QrScanner';
import { Camera, CheckCircle2, Loader2, QrCode, AlertCircle } from 'lucide-react';

interface ScanResult {
  code: string;
  status: 'submitting' | 'success' | 'error';
  message?: string;
  timestamp: number;
}

export default function Home() {
  const [recentScan, setRecentScan] = useState<ScanResult | null>(null);
  const isSubmittingRef = useRef(false);
  const lastScanCodeRef = useRef<string | null>(null);
  const lastScanTimeRef = useRef<number>(0);

  const handleSubmit = useCallback(async (code: string) => {
    if (!code) return;

    isSubmittingRef.current = true;
    setRecentScan({ code, status: 'submitting', timestamp: Date.now() });

    try {
      const response = await fetch('/api/sheet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceId: code }),
      });

      const data = await response.json();

      if (response.ok) {
        setRecentScan({ code, status: 'success', timestamp: Date.now(), message: 'Đã thêm thành công vào Google Sheet' });
      } else {
        setRecentScan({ code, status: 'error', timestamp: Date.now(), message: data.message || 'Lỗi khi ghi dữ liệu' });
      }
    } catch (error) {
      setRecentScan({ code, status: 'error', timestamp: Date.now(), message: 'Lỗi kết nối mạng hoặc server' });
      console.error(error);
    } finally {
      isSubmittingRef.current = false;
    }
  }, []);

  const handleScanSuccess = useCallback((decodedText: string) => {
    const now = Date.now();
    
    // Prevent duplicate scans within 3 seconds, or any scan while submitting
    if (isSubmittingRef.current) return;
    
    if (decodedText === lastScanCodeRef.current && (now - lastScanTimeRef.current < 3000)) {
      return; // Ignore duplicate scan within 3 seconds
    }

    lastScanCodeRef.current = decodedText;
    lastScanTimeRef.current = now;
    
    handleSubmit(decodedText);
  }, [handleSubmit]);

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <QrCode className="mx-auto h-12 w-12 text-blue-600" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Quét Mã Thiết Bị
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Đưa camera vào mã QR để tự động quét và thêm vào file Sheet.
          </p>
        </div>

        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="space-y-6">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Camera className="h-5 w-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-500">Camera đang hoạt động</span>
            </div>
            
            <QrScanner onScanSuccess={handleScanSuccess} />

            {/* Status notification */}
            {recentScan && (
              <div className={`mt-6 rounded-md p-4 transition-all duration-300 ${
                recentScan.status === 'submitting' ? 'bg-blue-50 border border-blue-200' :
                recentScan.status === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex">
                  <div className="flex-shrink-0">
                    {recentScan.status === 'submitting' && <Loader2 className="h-5 w-5 text-blue-400 animate-spin" />}
                    {recentScan.status === 'success' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                    {recentScan.status === 'error' && <AlertCircle className="h-5 w-5 text-red-500" />}
                  </div>
                  <div className="ml-3 w-full">
                    <h3 className={`text-sm font-bold ${
                      recentScan.status === 'submitting' ? 'text-blue-800' :
                      recentScan.status === 'success' ? 'text-green-800' : 'text-red-800'
                    }`}>
                      Mã: {recentScan.code}
                    </h3>
                    <div className={`mt-2 text-sm ${
                      recentScan.status === 'submitting' ? 'text-blue-700' :
                      recentScan.status === 'success' ? 'text-green-700' : 'text-red-700'
                    }`}>
                      <p>
                        {recentScan.status === 'submitting' && 'Đang đẩy dữ liệu lên Google Sheet...'}
                        {recentScan.status === 'success' && (recentScan.message || 'Thêm thành công!')}
                        {recentScan.status === 'error' && (recentScan.message || 'Có lỗi xảy ra')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
