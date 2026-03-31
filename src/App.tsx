import React, { useState } from 'react';
import { Server, ShieldCheck, Loader2 } from 'lucide-react';
import { CsvUploader } from './components/CsvUploader';
import { Dashboard } from './components/Dashboard';
import { processAssets } from './lib/mockApi';
import { RawAsset, FleetHealth } from './types';

export default function App() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [healthData, setHealthData] = useState<FleetHealth | null>(null);

  const handleUpload = async (rawAssets: RawAsset[]) => {
    setIsProcessing(true);
    try {
      const result = await processAssets(rawAssets);
      setHealthData(result);
    } catch (error) {
      console.error("Failed to process assets:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setHealthData(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Server className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-gray-900">
              IT Asset Auditor
            </h1>
          </div>
          <div className="flex items-center text-sm font-medium text-gray-500">
            <ShieldCheck className="w-4 h-4 mr-1.5 text-green-500" />
            Secure Local Processing
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!healthData && !isProcessing && (
          <div className="text-center max-w-2xl mx-auto mt-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Automate your hardware lifecycle
            </h2>
            <p className="mt-4 text-lg text-gray-500">
              Upload your IT asset inventory CSV. We'll instantly check warranty statuses against our mock API and generate a professional fleet health report.
            </p>
            <CsvUploader onUpload={handleUpload} isLoading={isProcessing} />
          </div>
        )}

        {isProcessing && (
          <div className="flex flex-col items-center justify-center h-64 mt-12 animate-in fade-in duration-300">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Analyzing Fleet Data...</h3>
            <p className="text-sm text-gray-500 mt-2">Checking warranty APIs and calculating lifecycles.</p>
          </div>
        )}

        {healthData && !isProcessing && (
          <Dashboard data={healthData} onReset={handleReset} />
        )}
      </main>
    </div>
  );
}
