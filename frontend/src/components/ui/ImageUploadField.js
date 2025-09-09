'use client';

import { useState, useEffect } from 'react';
import FileUpload from './FileUpload';
import Button from './Button';
import { User, Image as ImageIcon } from 'lucide-react';
import { getImageUrl } from '@/lib/imageUtils';

// Reusable image upload component for admin forms
const ImageUploadField = ({ 
  label = "Image", 
  description = "Upload an image (JPG, PNG, or WebP)",
  value, 
  onChange, 
  accept = "image/*",
  className = "",
  showPreview = true,
  previewSize = "h-20 w-20"
}) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Using centralized image URL utility

  // Reset error state when value changes
  useEffect(() => {
    setImageError(false);
    setIsLoading(false);
  }, [value]);

  const handleUpload = (uploadedFile) => {
    if (uploadedFile && uploadedFile.url) {
      onChange(uploadedFile.url);
      setIsLoading(false);
    } else {
      console.error('Upload failed:', uploadedFile);
      setIsLoading(false);
    }
  };

  const handleImageError = () => {
    setImageError(true);
    setIsLoading(false);
  };

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const handleRemove = () => {
    onChange('');
    setImageError(false);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <FileUpload
        label={label}
        accept={accept}
        type="image"
        onUpload={handleUpload}
        description={description}
      />

      {/* Preview section */}
      {showPreview && value && (
        <div className="mt-3">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Current Image:
          </label>
          <div className="flex items-center space-x-3">
            {!imageError ? (
              <>
                {isLoading && (
                  <div className={`${previewSize} bg-gray-100 flex items-center justify-center rounded-lg border border-gray-200`}>
                    <div className="animate-pulse bg-gray-300 w-full h-full rounded-lg"></div>
                  </div>
                )}
                <img
                  src={getImageUrl(value)}
                  alt="Preview"
                  className={`${previewSize} object-cover rounded-lg border border-gray-200 ${isLoading ? 'hidden' : ''}`}
                  onError={handleImageError}
                  onLoad={handleImageLoad}
                />
              </>
            ) : (
              <div className={`${previewSize} bg-gray-200 flex items-center justify-center rounded-lg border border-gray-200`}>
                <ImageIcon className="h-8 w-8 text-gray-400" />
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemove}
              className="text-red-600 hover:text-red-700"
            >
              Remove Image
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploadField;
