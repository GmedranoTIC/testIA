
import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { parseH5PFile } from './services/h5pParser';
import { generateHtmlFromH5P } from './services/geminiService';
import { H5PContent, ConversionStatus } from './types';
import { CodeDisplay } from './components/CodeDisplay';

const App: React.FC = () => {
  const [status, setStatus] = useState<ConversionStatus>(ConversionStatus.IDLE);
  const [content, setContent] = useState<H5PContent | null>(null);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.h5p')) {
      setError('Please upload a valid .h5p file');
      return;
    }

    try {
      setError(null);
      setStatus(ConversionStatus.READING);
      const parsedContent = await parseH5PFile(file);
      setContent(parsedContent);
      setStatus(ConversionStatus.PARSING);
    } catch (err: any) {
      setError(err.message || 'Error reading H5P file');
      setStatus(ConversionStatus.ERROR);
    }
  };

  const startConversion = async () => {
    if (!content) return;
    
    try {
      setStatus(ConversionStatus.AI_PROCESSING);
      const code = await generateHtmlFromH5P(content);
      setGeneratedCode(code);
      setStatus(ConversionStatus.COMPLETED);
    } catch (err: any) {
      setError(err.message || 'Error generating HTML');
      setStatus(ConversionStatus.ERROR);
    }
  };

  const reset = () => {
    setStatus(ConversionStatus.IDLE);
    setContent(null);
    setGeneratedCode('');
    setError(null);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Hero Section */}
        <section className="text-center space-y-4">
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Turn <span className="text-indigo-600">H5P Interactivity</span> into Clean Code
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Extract content from H5P files and use advanced AI to generate modern, standalone React components styled with Tailwind CSS.
          </p>
        </section>

        {/* Upload Area */}
        {status === ConversionStatus.IDLE || status === ConversionStatus.ERROR ? (
          <div className={`relative border-2 border-dashed rounded-2xl p-12 transition-all ${error ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white hover:border-indigo-400'}`}>
            <input 
              type="file" 
              accept=".h5p" 
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex flex-col items-center text-center space-y-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${error ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-600'}`}>
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <p className="text-xl font-semibold text-slate-900">
                  {error ? 'Oops!' : 'Drop your .h5p file here'}
                </p>
                <p className="text-slate-500 mt-1">
                  {error || 'Or click to browse your computer'}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Processing State */}
        {(status === ConversionStatus.READING || status === ConversionStatus.PARSING || status === ConversionStatus.AI_PROCESSING) && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center space-y-6">
            <div className="flex justify-center">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-slate-900">
                {status === ConversionStatus.READING && "Opening package..."}
                {status === ConversionStatus.PARSING && "Analyzing data structure..."}
                {status === ConversionStatus.AI_PROCESSING && "Gemini is building your component..."}
              </h3>
              <p className="text-slate-500">This might take a few moments depending on file size.</p>
            </div>
            
            {status === ConversionStatus.AI_PROCESSING && (
              <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 text-sm text-indigo-700 max-w-sm mx-auto animate-pulse">
                "Wait until you see how smooth the Tailwind classes look!"
              </div>
            )}
          </div>
        )}

        {/* Parsed Info / Conversion Trigger */}
        {status === ConversionStatus.PARSING && content && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-semibold text-slate-900">Content Summary</h3>
              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded uppercase tracking-wider">Ready</span>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">Title</label>
                  <p className="text-lg font-medium text-slate-900">{content.metadata.title}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">Primary Library</label>
                  <p className="text-sm text-slate-700 font-mono bg-slate-100 px-2 py-1 rounded inline-block">
                    {content.metadata.mainLibrary}
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                 <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">Assets Detected</label>
                  <p className="text-sm text-slate-700">
                    {Object.keys(content.files).length} media files found in package.
                  </p>
                </div>
                <button 
                  onClick={startConversion}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  <span>Magic Convert with Gemini</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Result Area */}
        {status === ConversionStatus.COMPLETED && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-900">Your New Component</h3>
              <button onClick={reset} className="text-sm text-indigo-600 hover:underline font-medium">
                Convert another file
              </button>
            </div>
            
            <CodeDisplay code={generatedCode} title={content?.metadata.title || 'Generated Content'} />
            
            <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-6 text-sm text-yellow-800">
              <div className="flex space-x-3">
                <svg className="w-5 h-5 text-yellow-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="space-y-2">
                  <p className="font-bold">Next Steps:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Copy this component into your React project.</li>
                    <li>Ensure you have <strong>Tailwind CSS</strong> installed.</li>
                    <li>Pass the extracted assets (available in the converter logic) as a <code>media</code> prop if needed.</li>
                    <li>This component handles its own state for interactivity!</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default App;
