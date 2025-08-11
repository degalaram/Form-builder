import { type VariantProps, cva } from "class-variance-authority";
import { ButtonHTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

const button = cva(
  "text-base transition-transform focus-visible:outline-none will-change-transform disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer",
  {
    variants: {
      intent: {
        primary: "border border-solid rounded",
        secondary: "border border-solid rounded",
        tertiary: "",
        icon: "p-1 rounded",
      },
      color: {
        primary:
          "border-color-primary hover:bg-color-primary-hover focus-visible:ring-offset-color-primary-hover focus-visible:ring-4",
        success:
          "border-color-success hover:bg-color-success-hover focus-visible:ring-color-success-hover focus-visible:ring-4",
        error:
          "border-color-error hover:bg-color-error-hover focus-visible:ring-color-error-hover focus-visible:ring-4",
      },
      size: {
        xs: "w-16 p-1 text-xs",
        sm: "w-24 p-2",
        md: "w-40 p-3",
        lg: "w-96 p-4",
        full: "w-full p-4",
      },
      disableAnimation: {
        true: "",
        false: "hover:-translate-y-px active:translate-y-px disabled:hover:translate-y-0 disabled:active:translate-y-0",
      },
    },
    compoundVariants: [
      { intent: "primary", color: "primary", class: "bg-color-primary text-white disabled:hover:bg-color-primary" },
      { intent: "primary", color: "success", class: "bg-color-success text-white disabled:hover:bg-color-success" },
      { intent: "primary", color: "error", class: "bg-color-error text-white disabled:hover:bg-color-error" },

      { intent: "secondary", color: "primary", class: "bg-transparent text-color-primary hover:text-white disabled:hover:text-color-primary" },
      { intent: "secondary", color: "success", class: "bg-transparent text-color-success hover:text-white disabled:hover:text-color-success" },
      { intent: "secondary", color: "error", class: "bg-transparent text-color-error hover:text-white disabled:hover:text-color-error" },

      { intent: "tertiary", color: "primary", class: "text-color-primary hover:text-color-primary-hover p-0 w-auto" },
      { intent: "tertiary", color: "success", class: "text-color-success hover:text-color-success-hover p-0 w-auto" },
      { intent: "tertiary", color: "error", class: "text-color-error hover:text-color-error-hover p-0 w-auto" },

      { intent: "icon", color: "primary", class: "text-color-primary hover:bg-color-background" },
      { intent: "icon", color: "success", class: "text-color-success hover:bg-color-background" },
      { intent: "icon", color: "error", class: "text-color-error hover:bg-color-background" },
    ],
    defaultVariants: {
      disableAnimation: false,
      size: "sm",
      color: "primary",
    },
  }
);

export type ButtonVariantProps = VariantProps<typeof button>;

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color" | "size">,
    Omit<ButtonVariantProps, "intent">,
    Required<Pick<ButtonVariantProps, "intent">> {
  className?: string;
  type?: "button" | "submit" | "reset";
}

export const INTENT = {
  primary: "primary",
  secondary: "secondary",
  tertiary: "tertiary",
  icon: "icon",
} as const;

export const SIZE = {
  xs: "xs",
  sm: "sm",
  md: "md",
  lg: "lg",
  full: "full",
} as const;

export const COLOR = {
  primary: "primary",
  success: "success",
  error: "error",
} as const;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ color, className, intent, type = "button", size, disableAnimation, ...others }, ref) => {
    return (
      <button
        {...others}
        className={twMerge(
          button({
            color,
            intent,
            size: intent === "icon" ? undefined : size,
            disableAnimation,
          }),
          className
        )}
        type={type}
        ref={ref}
      />
    );
  }
);

Button.displayName = "Button";

export default Button;
