import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { performVirtualTryOn } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { ArrowRightIcon } from './components/icons/ArrowRightIcon';

const App: React.FC = () => {
  const [personFile, setPersonFile] = useState<File | null>(null);
  const [topFile, setTopFile] = useState<File | null>(null);
  const [bottomFile, setBottomFile] = useState<File | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleTryOn = useCallback(async () => {
    if (!personFile || (!topFile && !bottomFile)) {
      setError('인물 사진과 함께 상의 또는 하의 사진을 하나 이상 업로드해주세요.');
      return;
    }

    setError(null);
    setIsLoading(true);
    setGeneratedImage(null);

    try {
      const personImageBase64 = await fileToBase64(personFile);
      const personMimeType = personFile.type;
      
      const topImageBase64 = topFile ? await fileToBase64(topFile) : null;
      const topMimeType = topFile ? topFile.type : null;
      
      const bottomImageBase64 = bottomFile ? await fileToBase64(bottomFile) : null;
      const bottomMimeType = bottomFile ? bottomFile.type : null;

      const resultBase64 = await performVirtualTryOn(
        personImageBase64,
        personMimeType,
        topImageBase64,
        topMimeType,
        bottomImageBase64,
        bottomMimeType
      );
      
      setGeneratedImage(`data:image/jpeg;base64,${resultBase64}`);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsLoading(false);
    }
  }, [personFile, topFile, bottomFile]);
  
  const handleClearPerson = useCallback(() => setPersonFile(null), []);
  const handleClearTop = useCallback(() => setTopFile(null), []);
  const handleClearBottom = useCallback(() => setBottomFile(null), []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-gray-200 font-sans">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-stretch flex-grow">
          
          {/* Input Section */}
          <div className="lg:col-span-3 w-full bg-slate-800/50 rounded-2xl p-6 shadow-2xl border border-slate-700 flex flex-col">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-teal-300 to-sky-400">나만의 룩 만들기</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 flex-grow items-center">
              <ImageUploader
                title="내 사진"
                onImageUpload={setPersonFile}
                onImageClear={handleClearPerson}
                description="선명한 전신 사진을 업로드하세요."
              />
              <ImageUploader
                title="상의"
                onImageUpload={setTopFile}
                onImageClear={handleClearTop}
                description="상의 사진을 업로드하세요."
              />
              <ImageUploader
                title="하의"
                onImageUpload={setBottomFile}
                onImageClear={handleClearBottom}
                description="하의 사진을 업로드하세요."
              />
            </div>
            <button
              onClick={handleTryOn}
              disabled={isLoading || !personFile || (!topFile && !bottomFile)}
              className="w-full flex items-center justify-center gap-3 bg-teal-500 hover:bg-teal-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-teal-400 focus:ring-opacity-50"
            >
              {isLoading ? '생성 중...' : '가상 피팅'}
              {!isLoading && <ArrowRightIcon />}
            </button>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>

          {/* Output Section */}
          <div className="lg:col-span-2 w-full bg-slate-800/50 rounded-2xl p-6 shadow-2xl border border-slate-700 min-h-[300px] flex flex-col items-center justify-center">
            <ResultDisplay
              isLoading={isLoading}
              generatedImage={generatedImage}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;