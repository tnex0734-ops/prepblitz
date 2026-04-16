import { cn } from "@/lib/utils";
import type { ReactNode, HTMLAttributes } from "react";

interface BlitzCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
}

const BlitzCard = ({ children, hoverable = true, className, ...props }: BlitzCardProps) => {
  return (
    <div
      className={cn(
        "bg-card border border-border rounded-lg p-5 transition-colors duration-150",
        hoverable && "hover:border-primary/30 cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default BlitzCard;
