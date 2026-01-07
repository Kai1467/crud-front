'use client';
import React, { useState, useRef, useCallback } from 'react';
import styles from './ImageUpload.module.css';

export interface ImageUploadProps {
  value?: string | null; // 既存の画像URL
  onChange: (imageUrl: string | null) => void;
  onFileSelect?: (file: File) => Promise<string>; // ファイル選択時にアップロードを実行
  error?: string;
  disabled?: boolean;
  label?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  onFileSelect,
  error,
  disabled = false,
  label = '画像',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      // ファイル形式の検証
      if (!file.type.startsWith('image/')) {
        setUploadError('画像ファイルを選択してください');
        return;
      }

      // ファイルサイズの検証（5MB制限）
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setUploadError('ファイルサイズは5MB以下にしてください');
        return;
      }

      setUploadError(null);
      setIsUploading(true);

      try {
        if (onFileSelect) {
          // カスタムアップロード関数が提供されている場合
          const imageUrl = await onFileSelect(file);
          onChange(imageUrl);
        } else {
          // ファイルを直接URLとして使用（プレビュー用）
          const reader = new FileReader();
          reader.onload = (e) => {
            const result = e.target?.result as string;
            onChange(result);
          };
          reader.readAsDataURL(file);
        }
      } catch (error) {
        console.error('画像アップロードエラー:', error);
        setUploadError(
          error instanceof Error ? error.message : '画像のアップロードに失敗しました',
        );
      } finally {
        setIsUploading(false);
      }
    },
    [onChange, onFileSelect],
  );

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
    // 同じファイルを再度選択できるようにリセット
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setUploadError(null);
  };

  const displayError = error || uploadError;

  return (
    <div className={styles.container}>
      <label className={styles.label}>{label}</label>
      <div
        className={`${styles.uploadArea} ${isDragging ? styles.dragging : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        style={{ cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1 }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          className={styles.input}
          disabled={disabled}
        />
        {isUploading ? (
          <div className={styles.uploadText}>アップロード中...</div>
        ) : value ? (
          <div className={styles.previewContainer}>
            <img src={value} alt="プレビュー" className={styles.previewImage} />
            {!disabled && (
              <button
                type="button"
                className={styles.removeButton}
                onClick={handleRemove}
                aria-label="画像を削除"
              >
                ×
              </button>
            )}
          </div>
        ) : (
          <>
            <div className={styles.uploadText}>
              クリックまたはドラッグ&ドロップで画像をアップロード
            </div>
            <div className={styles.uploadHint}>対応形式: JPG, PNG, GIF, WebP (最大5MB)</div>
          </>
        )}
      </div>
      {displayError && <div className={styles.error}>{displayError}</div>}
    </div>
  );
};

export default ImageUpload;

