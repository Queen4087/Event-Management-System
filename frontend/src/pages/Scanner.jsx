import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { axiosInstance } from '../lib/axios';
import { CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Scanner = () => {
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const scanner = new Html5QrcodeScanner("reader", { qrbox: { width: 250, height: 250 }, fps: 5 });
    
    scanner.render(async (decodedText) => {
      scanner.clear();
      try {
        const res = await axiosInstance.post('/scan-qr', { qr_code: decodedText });
        setScanResult(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid or already scanned QR code.');
      }
    }, (error) => {
      // ignore empty scans naturally
    });

    return () => {
      scanner.clear().catch(e => console.error("Scanner error", e));
    };
  }, []);

  return (
    <div className="pt-24 min-h-screen pb-12">
       <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
         <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-primary transition-colors mb-6 cursor-pointer">
          <ArrowLeft className="h-5 w-5 mr-2" /> Back
         </button>

         <div className="glass p-8 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800 text-center relative z-0">
            <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">QR Code Scanner</h2>
            
            {!scanResult && !error && (
              <div id="reader" className="w-full text-black bg-white rounded-xl overflow-hidden shadow-inner border-2 border-dashed border-gray-300"></div>
            )}

            {scanResult && (
               <div className="mt-8 animate-in zoom-in">
                  <CheckCircle className="h-24 w-24 text-green-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-green-600 mb-2">Valid Ticket!</h3>
                  <p className="text-gray-600 dark:text-gray-300">Success. Entry granted.</p>
                  <button onClick={() => { setScanResult(null); setError(null); }} className="mt-6 px-6 py-2 bg-primary text-white rounded-full cursor-pointer hover:bg-primary-focus transition-colors">Scan Another</button>
               </div>
            )}

            {error && (
               <div className="mt-8 animate-in zoom-in">
                  <XCircle className="h-24 w-24 text-red-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-red-600 mb-2">Scan Failed</h3>
                  <p className="text-gray-600 dark:text-gray-300">{error}</p>
                  <button onClick={() => { setScanResult(null); setError(null); }} className="mt-6 px-6 py-2 bg-primary text-white rounded-full cursor-pointer hover:bg-primary-focus transition-colors">Try Again</button>
               </div>
            )}
         </div>
       </div>
    </div>
  );
};

export default Scanner;
