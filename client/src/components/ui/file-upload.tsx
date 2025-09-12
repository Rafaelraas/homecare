import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, File, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFilesChange: (files: File[]) => void;
  acceptedTypes?: string[];
  maxFiles?: number;
  maxSize?: number; // in bytes
  className?: string;
}

export function FileUpload({
  onFilesChange,
  acceptedTypes = ['.pdf', '.jpg', '.jpeg', '.png'],
  maxFiles = 5,
  maxSize = 5 * 1024 * 1024, // 5MB
  className
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setErrors([]);
    const newErrors: string[] = [];

    // Handle rejected files
    rejectedFiles.forEach((rejection) => {
      rejection.errors.forEach((error: any) => {
        if (error.code === 'file-too-large') {
          newErrors.push(`${rejection.file.name}: Arquivo muito grande (máximo ${(maxSize / 1024 / 1024).toFixed(1)}MB)`);
        } else if (error.code === 'file-invalid-type') {
          newErrors.push(`${rejection.file.name}: Tipo de arquivo não suportado`);
        }
      });
    });

    // Check total files limit
    const totalFiles = uploadedFiles.length + acceptedFiles.length;
    if (totalFiles > maxFiles) {
      newErrors.push(`Máximo de ${maxFiles} arquivos permitidos`);
      return;
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    // Add new files
    const updatedFiles = [...uploadedFiles, ...acceptedFiles];
    setUploadedFiles(updatedFiles);
    onFilesChange(updatedFiles);
  }, [uploadedFiles, maxFiles, maxSize, onFilesChange]);

  const removeFile = (fileToRemove: File) => {
    const updatedFiles = uploadedFiles.filter(file => file !== fileToRemove);
    setUploadedFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>),
    maxSize,
    maxFiles: maxFiles - uploadedFiles.length,
    disabled: uploadedFiles.length >= maxFiles
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={cn("space-y-4", className)}>
      <Card 
        {...getRootProps()} 
        className={cn(
          "border-2 border-dashed transition-colors cursor-pointer",
          isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25",
          uploadedFiles.length >= maxFiles ? "opacity-50 cursor-not-allowed" : "hover:border-primary"
        )}
        data-testid="file-upload-dropzone"
      >
        <CardContent className="p-8 text-center">
          <input {...getInputProps()} data-testid="file-upload-input" />
          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          {isDragActive ? (
            <p className="text-lg font-medium">Solte os arquivos aqui...</p>
          ) : (
            <div>
              <p className="text-lg font-medium mb-2">
                Arraste arquivos aqui ou clique para selecionar
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                Tipos aceitos: {acceptedTypes.join(', ')}
              </p>
              <p className="text-xs text-muted-foreground">
                Máximo {maxFiles} arquivos, {(maxSize / 1024 / 1024).toFixed(1)}MB cada
              </p>
            </div>
          )}
          {uploadedFiles.length >= maxFiles && (
            <p className="text-sm text-muted-foreground mt-2">
              Limite de arquivos atingido
            </p>
          )}
        </CardContent>
      </Card>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="space-y-2">
          {errors.map((error, index) => (
            <div key={index} className="flex items-center space-x-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          ))}
        </div>
      )}

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium">Arquivos Selecionados:</h4>
          {uploadedFiles.map((file, index) => (
            <div 
              key={index} 
              className="flex items-center justify-between p-3 border border-border rounded-lg bg-muted/50"
              data-testid={`uploaded-file-${index}`}
            >
              <div className="flex items-center space-x-3">
                <File className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">
                  {file.type.split('/')[1]?.toUpperCase() || 'FILE'}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(file)}
                  data-testid={`remove-file-${index}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
