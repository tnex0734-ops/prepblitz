import { motion } from "framer-motion";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type BlitzButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type BlitzButtonSize = "sm" | "md" | "lg";

interface BlitzButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BlitzButtonVariant;
  size?: BlitzButtonSize;
  children: ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<BlitzButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:brightness-110",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "bg-transparent text-foreground hover:bg-secondary",
  danger: "bg-destructive text-destructive-foreground hover:brightness-110",
};

const sizeClasses: Record<BlitzButtonSize, string> = {
  sm: "px-3.5 py-2 text-small rounded-lg gap-1.5",
  md: "px-5 py-2.5 text-body rounded-xl gap-2",
  lg: "px-8 py-3.5 text-subheading rounded-xl gap-2",
};

const BlitzButton = forwardRef<HTMLButtonElement, BlitzButtonProps>(
  ({ variant = "primary", size = "md", fullWidth, className, children, disabled, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.12, ease: "easeOut" }}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className
        )}
        disabled={disabled}
        {...(props as any)}
      >
        {children}
      </motion.button>
    );
  }
);

BlitzButton.displayName = "BlitzButton";
export default BlitzButton;
