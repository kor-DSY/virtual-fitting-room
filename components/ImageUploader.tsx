import React, { useState, useRef, useCallback, ChangeEvent } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { CloseIcon } from './icons/CloseIcon';

interface ImageUploaderProps {
  title: string;
  description: string;
  onImageUpload: (file: File) => void;
  onImageClear: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ title, description, onImageUpload, onImageClear }) => {
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
        onImageUpload(file);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload]);

  const handleAreaClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreviewUrl(reader.result as string);
            onImageUpload(file);
        };
        reader.readAsDataURL(file);
    }
  };
  
  const handleClear = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onImageClear();
  }, [onImageClear]);

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-xl font-semibold mb-2 text-slate-300">{title}</h3>
      <div
        className="w-full aspect-square bg-slate-700/50 rounded-lg border-2 border-dashed border-slate-600 flex flex-col items-center justify-center text-center p-4 cursor-pointer transition-colors duration-300 hover:border-teal-400 hover:bg-slate-700/70 relative group"
        onClick={handleAreaClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
        {imagePreviewUrl ? (
          <>
            <img src={imagePreviewUrl} alt="Preview" className="max-h-full max-w-full object-contain rounded-md" />
            <button
              onClick={handleClear}
              className="absolute top-2 right-2 bg-black bg-opacity-50 text-white p-1 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100 hover:bg-opacity-75 hover:scale-110"
              aria-label="이미지 지우기"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </>
        ) : (
          <div className="text-slate-400">
            <UploadIcon className="mx-auto h-12 w-12 text-slate-500 mb-2" />
            <p className="font-semibold">클릭하여 업로드</p>
            <p className="text-xs">{description}</p>
          </div>
        )}
      </div>
    </div>
  );
};
