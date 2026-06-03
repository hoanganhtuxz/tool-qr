'use client';

import { useState } from 'react';
import QrScanner from '@/components/QrScanner';
import { Camera, CheckCircle2, Loader2, QrCode } from 'lucide-react';

export default function Home() {
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleScanSuccess = (decodedText: string) => {
    // Only set if it's different and not currently submitting
    if (decodedText !== scannedCode && !isSubmitting) {
      setScannedCode(decodedText);
      setSubmitStatus('idle');
      // Automatically submit when scanned
      handleSubmit(decodedText);
    }
  };

  const handleSubmit = async (code: string) => {
    if (!code) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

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
        setSubmitStatus('success');
      } else {
        setSubmitStatus('error');
        setErrorMessage(data.message || 'Lỗi khi ghi dữ liệu vào Google Sheet');
      }
    } catch (error) {
      setSubmitStatus('error');
      setErrorMessage('Lỗi kết nối mạng hoặc server');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRescan = () => {
    setScannedCode(null);
    setSubmitStatus('idle');
    setErrorMessage('');
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <QrCode className="mx-auto h-12 w-12 text-blue-600" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Quét Mã Thiết Bị
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Hướng camera vào mã QR để lấy Mã hàng thiết bị.
          </p>
        </div>

        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {!scannedCode ? (
            <div className="space-y-6">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <Camera className="h-5 w-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-500">Camera đang bật</span>
              </div>
              <QrScanner
                onScanSuccess={handleScanSuccess}
              />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-md bg-blue-50 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-blue-400" aria-hidden="true" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">Đã quét thành công</h3>
                    <div className="mt-2 text-sm text-blue-700">
                      <p className="font-mono text-lg font-bold">Mã: {scannedCode}</p>
                    </div>
                  </div>
                </div>
              </div>

              {isSubmitting && (
                <div className="flex items-center justify-center text-gray-500 space-x-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Đang gửi dữ liệu lên Google Sheet...</span>
                </div>
              )}

              {submitStatus === 'success' && (
                <div className="rounded-md bg-green-50 p-4">
                  <p className="text-sm font-medium text-green-800">
                    Đã ghi thành công vào Google Sheet!
                  </p>
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="rounded-md bg-red-50 p-4">
                  <p className="text-sm font-medium text-red-800">
                    {errorMessage}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleRescan}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Quét mã khác
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
