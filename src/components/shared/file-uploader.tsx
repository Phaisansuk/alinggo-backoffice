'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File as FileIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { getPresignedUrl } from '@/services/uploads.service'; // Assuming this service exists

// Defines the shape of the file object that this component manages and returns
export interface UploadedFile {
  key: string;      // A unique key for React lists
  name: string;
  url: string;      // The final, permanent URL from cloud storage
  file: File;       // The original File object
}

interface FileUploaderProps {
  // Callback function to notify the parent component of the final list of uploaded files
  onUploadComplete: (uploadedFiles: UploadedFile[]) => void;
  initialFiles?: UploadedFile[];
}

export function FileUploader({ onUploadComplete, initialFiles = [] }: FileUploaderProps) {
  const [files, setFiles] = useState<UploadedFile[]>(initialFiles);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  /**
   * Principal Dev Note: This function implements the secure Presigned URL flow.
   * 1. It asks our backend for a secure, temporary upload link.
   * 2. It uploads the file directly to the cloud storage provider (GCS/S3).
   * This is highly scalable and keeps heavy traffic off our main application server.
   */
  const uploadFile = async (file: File): Promise<UploadedFile> => {
    const key = `${Date.now()}-${file.name}`; // Create a unique key for progress tracking
    
    try {
      // Step 1: Get the secure, temporary presigned URL from our backend
      const { presignedUrl, finalUrl } = await getPresignedUrl({
        fileName: file.name,
        fileType: file.type,
      });

      // Step 2: Upload the file directly to the cloud using the presigned URL
      await axios.put(presignedUrl, file, {
        headers: { 'Content-Type': file.type },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1)
          );
          setUploadProgress(prev => ({ ...prev, [key]: progress }));
        },
      });
      
      // Step 3: Return the file info with its final, permanent URL
      return { key, name: file.name, url: finalUrl, file };

    } catch (error) {
      console.error("Upload failed:", error);
      toast.error(`Failed to upload ${file.name}.`);
      throw error; // Re-throw to be caught by Promise.all
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    toast.info("Starting upload...");
    
    const newUploadPromises = acceptedFiles.map(file => uploadFile(file).catch(() => null));
    const uploadResults = await Promise.all(newUploadPromises);
    
    // Filter out any uploads that failed (returned null)
    const successfullyUploadedFiles = uploadResults.filter(Boolean) as UploadedFile[];

    if (successfullyUploadedFiles.length > 0) {
      const updatedFiles = [...files, ...successfullyUploadedFiles];
      setFiles(updatedFiles);
      onUploadComplete(updatedFiles); // Notify the parent component
      toast.success(`${successfullyUploadedFiles.length} file(s) uploaded successfully!`);
    }
  }, [files, onUploadComplete]);

  const removeFile = (key: string) => {
    const fileToRemove = files.find(file => file.key === key);
    if (!fileToRemove) return;

    // In a real app, you would also trigger an API call to delete the file from cloud storage.
    // Example: deleteAsset(fileToRemove.url);
    toast.info(`Removed file: ${fileToRemove.name}`);

    const updatedFiles = files.filter(file => file.key !== key);
    setFiles(updatedFiles);
    onUploadComplete(updatedFiles);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    // You can add file type/size restrictions here
    // accept: { 'image/*': ['.jpeg', '.png'], 'video/mp4': ['.mp4'] }
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
          isDragActive ? 'border-primary bg-primary/10' : 'border-gray-300 dark:border-gray-700 hover:border-primary/50'
        }`}
      >
        <input {...getInputProps()} />
        <UploadCloud className="h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-center text-gray-500">
          {isDragActive ? 'Drop the files here...' : "Drag 'n' drop some files here, or click to select files"}
        </p>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium">Uploaded Files:</h4>
          <ul className="space-y-3">
            {files.map(file => (
              <li key={file.key} className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center gap-3 overflow-hidden">
                  <FileIcon className="h-6 w-6 text-gray-500 flex-shrink-0" />
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    {uploadProgress[file.key] != null && uploadProgress[file.key] < 100 ? (
                      <Progress value={uploadProgress[file.key]} className="h-2 mt-1" />
                    ) : (
                      <p className="text-xs text-green-600">Upload complete</p>
                    )}
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="flex-shrink-0" onClick={() => removeFile(file.key)}>
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}