"use client";

import { useState, useRef, useEffect } from "react";

interface AnalysisResult {
  productName: string;
  category: string;
  estimatedBOM: {
    lowUSD: number;
    highUSD: number;
  };
  marketPrice: {
    lowUSD: number;
    highUSD: number;
  };
  materials?: string[];
  methodology?: string;
  confidence?: string;
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setImagePreview(dataUrl);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!imagePreview) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: imagePreview }),
      });

      if (!response.ok) throw new Error("Analysis failed");

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError("Failed to analyze image. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
    setImagePreview(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            RB's Actual Cost
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Discover the actual cost of any product
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-md mx-auto px-4 py-6">
        {/* Camera/Preview Section */}
        {!result && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-4">
            {imagePreview && (
              <div className="space-y-4">
                <img
                  src={imagePreview}
                  alt="Captured"
                  className="w-full rounded-lg"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setImagePreview(null);
                      setError(null);
                    }}
                    className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                  >
                    Retake
                  </button>
                  <button
                    onClick={analyzeImage}
                    disabled={isLoading}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {isLoading ? "Analyzing..." : "Analyze"}
                  </button>
                </div>
              </div>
            )}

            {!imagePreview && (
              <div className="space-y-3">
                {/* Camera Input - Hidden */}
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileInput}
                  className="hidden"
                />
                
                {/* Upload Input - Hidden */}
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
                
                {/* Take Photo Button */}
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  📷 Take Photo
                </button>
                
                {/* Upload Photo Button */}
                <button
                  onClick={() => uploadInputRef.current?.click()}
                  className="w-full bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold"
                >
                  📁 Upload Photo
                </button>
                
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
                  Choose how you want to capture the product
                </p>
              </div>
            )}
          </div>
        )}

        {/* Results Section */}
        {result && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 space-y-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {result.productName}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {result.category}
              </p>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                💰 Estimated BOM Cost
              </h3>
              <p className="text-2xl font-bold text-green-600">
                ${result.estimatedBOM.lowUSD.toFixed(2)} - ${result.estimatedBOM.highUSD.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Bill of Materials only (excludes labor, shipping, marketing)
              </p>
            </div>

            {result.marketPrice && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  🏷️ Market Price
                </h3>
                <p className="text-lg text-gray-700 dark:text-gray-300">
                  ${result.marketPrice.lowUSD.toFixed(2)} - ${result.marketPrice.highUSD.toFixed(2)}
                </p>
              </div>
            )}

            {result.materials && result.materials.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  📦 Materials
                </h3>
                <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300">
                  {result.materials.map((material, idx) => (
                    <li key={idx}>{material}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.methodology && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  📝 Methodology
                </h3>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {result.methodology}
                </p>
              </div>
            )}

            {result.confidence && (
              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    Confidence Level
                  </span>
                  <span className={`text-sm font-medium px-2 py-1 rounded ${
                    result.confidence === "High" ? "bg-green-100 text-green-800" :
                    result.confidence === "Low" ? "bg-red-100 text-red-800" :
                    "bg-yellow-100 text-yellow-800"
                  }`}>
                    {result.confidence}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={reset}
              className="w-full bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition mt-4"
            >
              Analyze Another Product
            </button>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}