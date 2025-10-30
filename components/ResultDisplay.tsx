
import React from 'react';
import { Spinner } from './Spinner';
import { DownloadIcon } from './icons/DownloadIcon';

interface ResultDisplayProps {
  isLoading: boolean;
  generatedImage: string | null;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ isLoading, generatedImage }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center text-center text-slate-400">
        <Spinner />
        <p className="mt-4 text-lg font-semibold animate-pulse">새로운 룩을 스타일링하는 중...</p>
        <p className="text-sm">잠시만 기다려 주세요.</p>
      </div>
    );
  }

  if (generatedImage) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center relative group">
        <img src={generatedImage} alt="Generated fashion" className="max-h-full max-w-full object-contain rounded-lg shadow-lg" />
        <a
          href={generatedImage}
          download="ai-패션-피팅.jpg"
          className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-3 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100 hover:bg-opacity-75 hover:scale-110"
          aria-label="이미지 다운로드"
        >
          <DownloadIcon />
        </a>
      </div>
    );
  }

  return (
    <div className="text-center text-slate-500">
      <h3 className="text-2xl font-bold mb-2">결과</h3>
      <p>가상 피팅을 시작하면 생성된 이미지가 여기에 표시됩니다.</p>
    </div>
  );
};
