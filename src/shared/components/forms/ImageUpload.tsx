import { useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { ImagePlus, X } from "lucide-react";

interface ImageUploadProps {
  value?: string | null;
  onChange?: (base64: string | null) => void;
  aspectRatio?: string;
  className?: string;
  placeholder?: string;
}

export function ImageUpload({
  value,
  onChange,
  aspectRatio = "3/4",
  className,
  placeholder = "UPLOAD IMAGE",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        onChange?.(reader.result as string);
      };
      reader.readAsDataURL(file);
    },
    [onChange],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  return (
    <div
      className={cn(
        "relative border-2 border-dashed border-border bg-secondary/50 overflow-hidden cursor-pointer transition-colors hover:border-accent",
        dragOver && "border-accent bg-accent/10",
        className,
      )}
      style={{ aspectRatio }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      {value ? (
        <>
          <img
            src={value}
            alt="Uploaded"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <button
            type="button"
            className="absolute top-1 right-1 p-1 bg-background/80 text-foreground hover:bg-destructive hover:text-white transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onChange?.(null);
            }}
          >
            <X className="w-3 h-3" />
          </button>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <ImagePlus className="w-8 h-8" />
          <span className="font-tech text-xs uppercase tracking-widest">
            {placeholder}
          </span>
        </div>
      )}
    </div>
  );
}
