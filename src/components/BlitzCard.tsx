import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode, HTMLAttributes } from "react";

interface BlitzCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
}

const BlitzCard = ({ children, hoverable = true, className, ...props }: BlitzCardProps) => {
  return (
    <motion.div
      whileHover={hoverable ? { y: -2 } : undefined}
      whileTap={hoverable ? { scale: 0.99 } : undefined}
      transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "bg-card border border-border rounded-xl p-5 transition-colors duration-200",
        hoverable && "hover:border-border cursor-pointer",
        className
      )}
      style={hoverable ? { ["--tw-border-opacity" as any]: undefined } : undefined}
      {...(props as any)}
    >
      {children}
    </motion.div>
  );
};

export default BlitzCard;
