import { motion } from "framer-motion";
import { Upload } from "lucide-react";
import { useCallback, useState, useRef } from "react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  uploading?: boolean;
  progress?: number;
}

const UploadZone = ({ onFileSelect, accept = ".pdf,.docx,.txt,.png,.jpg,.jpeg", uploading, progress }: UploadZoneProps) => {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) onFileSelect(file);
  }, [onFileSelect]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <motion.div
      whileTap={{ scale: 0.99 }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={cn(
        "border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-colors duration-200",
        dragOver ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/30"
      )}
    >
      <input ref={inputRef} type="file" accept={accept} onChange={handleChange} className="hidden" />
      <Upload size={40} strokeWidth={1.5} className="text-muted-foreground mx-auto mb-4" />
      <p className="text-body font-semibold text-foreground mb-1">
        {uploading ? "Uploading..." : "Drop files here"}
      </p>
      <p className="text-small text-muted-foreground">PDF, DOCX, TXT, or images</p>
      {uploading && progress !== undefined && (
        <div className="mt-4 w-full max-w-xs mx-auto h-1.5 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      )}
    </motion.div>
  );
};

export default UploadZone;
