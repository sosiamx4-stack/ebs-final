'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, File, Image } from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';
import { uploadAPI } from '@/lib/api';
import Button from './Button';
import toast from 'react-hot-toast';

const FileUpload = ({ 
  onUpload, 
  accept = 'image/*',
  maxSize = 5 * 1024 * 1024, // 5MB
  multiple = false,
  className,
  label,
  description,
  type = 'image'
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    console.log('Files dropped:', acceptedFiles);
    setUploading(true);
    const uploadPromises = acceptedFiles.map(async (file) => {
      try {
        console.log('Uploading file:', file.name);
        const response = await uploadAPI.uploadFile(file, type);
        console.log('Upload response:', response);
        const uploadedFile = {
          file,
          url: response.data.data.url,
          name: file.name,
          size: file.size,
        };
        return uploadedFile;
      } catch (error) {
        console.error('Upload error:', error);
        console.error('Error response:', error.response);
        const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
        const statusCode = error.response?.status;
        toast.error(`Failed to upload ${file.name}: ${errorMessage} (${statusCode})`);
        throw error;
      }
    });

    try {
      const results = await Promise.all(uploadPromises);
      setUploadedFiles(prev => [...prev, ...results]);
      
      if (onUpload) {
        if (multiple) {
          onUpload(results);
        } else {
          onUpload(results[0]);
        }
      }
      
      toast.success(`Successfully uploaded ${results.length} file(s)`);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  }, [onUpload, multiple, type]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      [accept]: []
    },
    maxSize,
    multiple,
    disabled: uploading,
  });

  const removeFile = (index) => {
    const newFiles = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(newFiles);
    if (onUpload) {
      if (multiple) {
        onUpload(newFiles);
      } else {
        onUpload(null);
      }
    }
  };

  const isImage = (file) => {
    return file.type?.startsWith('image/') || accept.includes('image');
  };

  return (
    <div className={cn('space-y-4', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
          isDragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400',
          uploading && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input {...getInputProps()} />
        
        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        
        {isDragActive ? (
          <p className="text-blue-600">Drop the files here...</p>
        ) : (
          <div>
            <p className="text-gray-600 mb-2">
              Drag & drop files here, or click to select
            </p>
            {description && (
              <p className="text-sm text-gray-500">{description}</p>
            )}
            <p className="text-xs text-gray-400 mt-2">
              Max size: {formatFileSize(maxSize)}
            </p>
          </div>
        )}
        
        {uploading && (
          <div className="mt-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-sm text-gray-600 mt-2">Uploading...</p>
          </div>
        )}
      </div>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Uploaded Files</h4>
          {uploadedFiles.map((uploadedFile, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                {isImage(uploadedFile.file) ? (
                  <Image className="h-5 w-5 text-gray-400" />
                ) : (
                  <File className="h-5 w-5 text-gray-400" />
                )}
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {uploadedFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(uploadedFile.size)}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeFile(index)}
                className="text-red-600 hover:text-red-700"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
