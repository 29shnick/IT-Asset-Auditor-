import React, { useCallback, useState } from 'react';
import Papa from 'papaparse';
import { CloudUpload, FileText, CircleAlert } from 'lucide-react';
import { RawAsset } from '../types';
import { cn } from '../lib/utils';

interface CsvUploaderProps {
  onUpload: (data: RawAsset[]) => void;
  isLoading: boolean;
}

export function CsvUploader({ onUpload, isLoading }: CsvUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const processFile = (file: File) => {
    setError(null);
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }

    Papa.parse<RawAsset>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError('Error parsing CSV. Please check the file format.');
          return;
        }
        onUpload(results.data);
      },
      error: (error) => {
        setError(error.message);
      }
    });
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [onUpload]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const downloadSample = () => {
    const sampleData = `Asset Tag,Model,Type,Purchase Date,Assigned To
TAG-001,ThinkPad T14,Laptop,2023-01-15,Alice Smith
TAG-002,MacBook Pro 16,Laptop,2020-11-20,Bob Jones
TAG-003,Dell XPS 13,Laptop,2024-02-10,Charlie Brown
TAG-004,iPad Pro,Tablet,2021-05-05,Diana Prince
TAG-005,ThinkPad T14,Laptop,2021-04-01,Eve Davis
TAG-006,MacBook Air,Laptop,2022-08-15,Frank Castle
TAG-007,Dell Monitor 27,Peripheral,2019-01-10,Shared
TAG-008,Surface Pro 9,Tablet,2023-11-01,Grace Hopper`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_assets.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-12">
      <div
        className={cn(
          "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-colors",
          isDragging ? "border-blue-500 bg-blue-50/50" : "border-gray-300 bg-gray-50 hover:bg-gray-100",
          isLoading && "opacity-50 pointer-events-none"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <CloudUpload className="w-12 h-12 mb-4 text-gray-400" />
          <p className="mb-2 text-sm text-gray-500">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500">CSV file containing hardware assets</p>
        </div>
        <input 
          type="file" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          accept=".csv"
          onChange={handleChange}
          disabled={isLoading}
        />
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start text-red-700">
          <CircleAlert className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="mt-6 flex items-center justify-center">
        <button
          onClick={downloadSample}
          className="flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          <FileText className="w-4 h-4 mr-2" />
          Download Sample CSV
        </button>
      </div>
    </div>
  );
}
