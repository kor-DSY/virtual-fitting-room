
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
  const [clothingFile, setClothingFile] = useState<File | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleTryOn = useCallback(async () => {
    if (!personFile || !clothingFile) {
      setError('인물 사진과 의류 사진을 모두 업로드해주세요.');
      return;
    }

    setError(null);
    setIsLoading(true);
    setGeneratedImage(null);

    try {
      const [personImageBase64, clothingImageBase64] = await Promise.all([
        fileToBase64(personFile),
        fileToBase64(clothingFile),
      ]);
      
      const personMimeType = personFile.type;
      const clothingMimeType = clothingFile.type;

      const resultBase64 = await performVirtualTryOn(
        personImageBase64,
        personMimeType,
        clothingImageBase64,
        clothingMimeType
      );
      
      setGeneratedImage(`data:image/jpeg;base64,${resultBase64}`);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsLoading(false);
    }
  }, [personFile, clothingFile]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-gray-200 font-sans">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Input Section */}
          <div className="w-full bg-slate-800/50 rounded-2xl p-6 shadow-2xl border border-slate-700">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-teal-300 to-sky-400">나만의 룩 만들기</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <ImageUploader
                title="내 사진"
                onImageUpload={setPersonFile}
                description="선명한 전신 사진을 업로드하세요."
              />
              <ImageUploader
                title="의류 아이템"
                onImageUpload={setClothingFile}
                description="의류 사진을 업로드하세요."
              />
            </div>
            <button
              onClick={handleTryOn}
              disabled={isLoading || !personFile || !clothingFile}
              className="w-full flex items-center justify-center gap-3 bg-teal-500 hover:bg-teal-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-teal-400 focus:ring-opacity-50"
            >
              {isLoading ? '생성 중...' : '가상 피팅'}
              {!isLoading && <ArrowRightIcon />}
            </button>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>

          {/* Output Section */}
          <div className="w-full bg-slate-800/50 rounded-2xl p-6 shadow-2xl border border-slate-700 min-h-[300px] lg:min-h-full flex items-center justify-center">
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
