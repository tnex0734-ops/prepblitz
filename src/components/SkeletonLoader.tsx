import { cn } from "@/lib/utils";

interface SkeletonLoaderProps {
  lines?: number;
  className?: string;
}

const SkeletonLoader = ({ lines = 4, className }: SkeletonLoaderProps) => {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-muted rounded-lg animate-pulse-glow"
          style={{ width: i === lines - 1 ? "60%" : `${85 + Math.random() * 15}%` }}
        />
      ))}
    </div>
  );
};

export default SkeletonLoader;
