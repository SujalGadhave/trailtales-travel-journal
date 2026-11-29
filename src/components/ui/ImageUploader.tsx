import {
  useState,
  useRef,
  useCallback,
  type DragEvent,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import { Upload, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ImageUploaderProps {
  onUpload: (files: File[]) => void;
  multiple?: boolean;
  className?: string;
}

export function ImageUploader({
  onUpload,
  multiple = true,
  className,
}: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const processFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;

      const allFiles = Array.from(fileList);
      const imageFiles = allFiles.filter((file) => file.type.startsWith('image/'));

      if (imageFiles.length === 0) {
        setErrorMsg('Please select valid image files (JPG, PNG, WebP, GIF).');
        return;
      }

      if (imageFiles.length < allFiles.length) {
        setErrorMsg('Some non-image files were skipped.');
      } else {
        setErrorMsg(null);
      }

      const filesToSend = multiple ? imageFiles : [imageFiles[0]];
      onUpload(filesToSend);
    },
    [multiple, onUpload]
  );

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    processFiles(event.dataTransfer.files);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    processFiles(event.target.files);
    event.target.value = '';
  };

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openFilePicker();
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={openFilePicker}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        aria-label={multiple ? 'Upload travel photos' : 'Upload a travel photo'}
        className={cn(
          'group relative flex flex-col items-center justify-center text-center cursor-pointer',
          'px-6 py-10 sm:py-12 rounded-3xl border-2 border-dashed',
          'motion-safe:transition-all motion-safe:duration-300',
          'focus:outline-none focus:ring-2 focus:ring-forest/40 dark:focus:ring-mustard/40',
          isDragging
            ? 'border-forest bg-forest/10 dark:border-mustard dark:bg-mustard/10 scale-[1.01]'
            : 'border-charcoal/20 dark:border-cream/20 bg-cream/40 dark:bg-charcoal/40 hover:border-forest/60 dark:hover:border-mustard/60 hover:bg-cream/70 dark:hover:bg-charcoal/60'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={handleInputChange}
          className="hidden"
          tabIndex={-1}
        />

        <div
          className={cn(
            'mb-4 flex h-14 w-14 items-center justify-center rounded-2xl',
            'motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105',
            isDragging
              ? 'bg-forest text-cream dark:bg-mustard dark:text-charcoal'
              : 'bg-forest/10 text-forest dark:bg-mustard/15 dark:text-mustard'
          )}
        >
          {isDragging ? (
            <ImageIcon className="h-7 w-7" aria-hidden="true" />
          ) : (
            <Upload className="h-7 w-7" aria-hidden="true" />
          )}
        </div>

        <p className="font-serif text-lg sm:text-xl font-semibold text-charcoal dark:text-cream mb-1.5">
          {isDragging
            ? 'Drop your photos here'
            : multiple
              ? 'Drag & drop your travel photos'
              : 'Drag & drop a cover photo'}
        </p>

        <p className="font-sans text-sm text-charcoal/65 dark:text-cream/65 mb-5 max-w-sm">
          Supports JPG, PNG, WebP, and GIF images{multiple ? ' — upload one or several at once' : ''}.
        </p>

        <span
          className={cn(
            'inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-sans font-medium',
            'bg-forest text-cream dark:bg-mustard dark:text-charcoal',
            'group-hover:bg-forest-light dark:group-hover:bg-mustard-light',
            'shadow-sm motion-safe:transition-colors'
          )}
        >
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
          {multiple ? 'Choose Photos' : 'Choose Photo'}
        </span>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-sans font-medium text-terracotta dark:text-terracotta-light"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {errorMsg}
        </p>
      )}
    </div>
  );
}

export default ImageUploader;
