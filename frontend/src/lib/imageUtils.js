'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

/**
/**
 * Get full image URL for frontend display.
 * Works for local dev and production backend.
 * @param {string} photoUrl - Relative path or full URL
 * @returns {string} - Fully qualified URL
 */export const getImageUrl = (photoUrl) => {
  if (!photoUrl) return '';

  if (photoUrl.startsWith('http')) {
    // Replace localhost with production backend in prod
    return photoUrl.replace(
      'http://localhost:3001',
      process.env.NEXT_PUBLIC_API_URL
    );
  }

  const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  const path = photoUrl.startsWith('/') ? photoUrl : `/${photoUrl}`;
  return `${backendUrl}${path}`;
};



/**
 * Next.js Image component with fallback and loading support
 */
export const ImageWithFallback = ({
  src,
  alt,
  className = '',
  onError,
  onLoad,
  fallbackIcon: FallbackIcon,
  fallbackClassName = 'h-8 w-8 text-gray-400',
  showFallback = true,
  width,
  height,
  ...props
}) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setImageError(false);
    setIsLoading(true);
  }, [src]);

  const handleError = (e) => {
    setImageError(true);
    setIsLoading(false);
    if (onError) onError(e);
  };

  const handleLoad = (e) => {
    setIsLoading(false);
    if (onLoad) onLoad(e);
  };

  if (!src || imageError) {
    if (!showFallback) return null;

    return (
      <div
        className={`bg-gray-200 flex items-center justify-center ${className}`}
        role="img"
        aria-label={alt}
      >
        {FallbackIcon ? (
          <FallbackIcon className={fallbackClassName} />
        ) : (
          <div className="text-gray-500 text-xs">No Image</div>
        )}
      </div>
    );
  }

  return (
    <div className={`${className} relative`}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="animate-pulse bg-gray-300 w-full h-full"></div>
        </div>
      )}
      <Image
        src={getImageUrl(src)}
        alt={alt}
        onError={handleError}
        onLoad={handleLoad}
        className={`${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity`}
        width={width || 200}
        height={height || 200}
        {...props}
      />
    </div>
  );
};
