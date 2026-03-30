import { clsx } from "clsx";
import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  strong?: boolean;
};

export function Card({ className, strong = false, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-[28px] border p-6 text-white/95",
        strong ? "glass-strong" : "glass",
        className
      )}
      {...props}
    />
  );
}
