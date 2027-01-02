import { cn } from "@/shared/lib/utils";
import React, { forwardRef } from "react";

export const StyledLabel: React.FC<
  React.LabelHTMLAttributes<HTMLLabelElement>
> = ({ className, ...props }) => (
  <label className={cn("text-sm", className)} {...props} />
);

export const FormContainer: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn("mb-5 md:rounded-lg md:bg-gray-50 md:p-3", className)}
    {...props}
  >
    {children}
  </div>
);

export const InputContainer: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn("flex flex-col gap-2 my-4 md:mx-2.5 md:my-2.5", className)}
    {...props}
  >
    {children}
  </div>
);

export const ButtonContainer: React.FC<
  React.HTMLAttributes<HTMLDivElement>
> = ({ className, children, ...props }) => (
  <div className={cn("flex justify-center gap-3", className)} {...props}>
    {children}
  </div>
);

export const TagsContainer: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn("flex justify-start items-center gap-2.5", className)}
    {...props}
  >
    {children}
  </div>
);

export const TagAddButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ className, children, ...props }) => (
  <button className={cn("", className)} {...props}>
    {children}
  </button>
);

export const TagDeleteButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ className, children, ...props }) => (
  <button className={cn("", className)} {...props}>
    {children}
  </button>
);

export const PreviewContainer: React.FC<
  React.HTMLAttributes<HTMLDivElement>
> = ({ className, children, ...props }) => (
  <div
    className={cn("grid grid-rows-2 gap-2.5 grid-cols-5", className)}
    {...props}
  >
    {children}
  </div>
);

export const PreviewImgContainer = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "relative flex flex-col justify-center items-center text-sm",
      className,
    )}
    {...props}
  >
    {children}
  </div>
));

export const PreviewImg: React.FC<
  React.ImgHTMLAttributes<HTMLImageElement>
> = ({ className, ...props }) => (
  <img
    className={cn("w-full h-auto object-contain", className)}
    alt="preview"
    {...props}
  />
);

export const PreviewName: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  className,
  children,
  ...props
}) => (
  <span className={cn("text-sm", className)} {...props}>
    {children}
  </span>
);
