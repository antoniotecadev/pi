'use client';

import React, { useCallback, useState } from 'react';
import { Upload, FileText, X, CheckCircle2, AlertCircle, Image as ImageIcon } from 'lucide-react';

interface PaymentUploadZoneProps {
  onUploadComplete: () => void;
}

interface UploadedFile {
  name: string;
  size: number;
  type: string;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function PaymentUploadZone({ onUploadComplete }: PaymentUploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback((f: File): string | null => {
    if (!ACCEPTED_TYPES.includes(f.type)) {
      return 'Formato não suportado. Use JPG, PNG, WebP ou PDF.';
    }
    if (f.size > MAX_FILE_SIZE) {
      return 'Ficheiro demasiado grande. Máximo 10 MB.';
    }
    return null;
  }, []);

  function handleFile(f: File) {
    const err = validateFile(f);
    if (err) {
      setError(err);
      setFile(null);
      return;
    }
    setError(null);
    setFile({ name: f.name, size: f.size, type: f.type });
  }

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      const err = validateFile(dropped);
      if (err) {
        setError(err);
        setFile(null);
      } else {
        setError(null);
        setFile({ name: dropped.name, size: dropped.size, type: dropped.type });
      }
    }
  }, [validateFile]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) handleFile(selected);
  }

  function handleSubmit() {
    if (!file) return;
    setUploading(true);
    // Backend integration point: upload file to Firebase Storage and create payment validation request in Firestore
    setTimeout(() => {
      setUploading(false);
      onUploadComplete();
    }, 2000);
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  const isPdf = file?.type === 'application/pdf';

  return (
    <div>
      {!file ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-[8px] p-8 text-center transition-all duration-200 cursor-pointer ${
            isDragActive
              ? 'drag-active border-primary bg-secondary' :'border-border bg-muted/30 hover:border-primary hover:bg-primary/5'
          }`}
        >
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={handleChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            aria-label="Carregar comprovativo de pagamento"
          />
          <div
            className={`w-14 h-14 rounded-[8px] flex items-center justify-center mx-auto mb-4 transition-all ${
              isDragActive ? 'bg-primary text-primary-foreground scale-110' : 'bg-muted text-muted-foreground'
            }`}
          >
            <Upload size={22} />
          </div>
          <p className="font-600 text-foreground mb-1">
            {isDragActive ? 'Solte o ficheiro aqui' : 'Arraste o comprovativo aqui'}
          </p>
          <p className="text-sm text-muted-foreground mb-3">
            ou clique para seleccionar do seu dispositivo
          </p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP ou PDF · Máximo 10 MB
          </p>
        </div>
      ) : (
        <div className="border border-border rounded-[8px] p-5 bg-card shadow-card">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isPdf ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
              }`}
            >
              {isPdf ? <FileText size={22} /> : <ImageIcon size={22} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-600 text-foreground text-sm truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{formatSize(file.size)}</p>
              <div className="flex items-center gap-1.5 mt-2">
                <CheckCircle2 size={13} className="text-green-500" />
                <span className="text-xs text-green-600 font-500">Ficheiro válido</span>
              </div>
            </div>
            <button
              onClick={() => { setFile(null); setError(null); }}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors flex-shrink-0"
              aria-label="Remover ficheiro"
            >
              <X size={15} className="text-muted-foreground" />
            </button>
          </div>

          <button
            onClick={handleSubmit}
            disabled={uploading}
            className="mt-4 w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-700 hover:opacity-90 transition-opacity active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                A enviar comprovativo...
              </>
            ) : (
              <>
                <Upload size={15} />
                Enviar Comprovativo
              </>
            )}
          </button>
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl animate-slide-up">
          <AlertCircle size={15} className="text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
    </div>
  );
}