"use client";

import clsx from "clsx";
import { type ButtonHTMLAttributes, type ReactNode, useCallback } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

/** Button with the cyber-noir lift+glow and a click ripple (transform/opacity only). */
export function Button({
  variant = "secondary",
  className,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const ripple = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const b = e.currentTarget;
    if (b.disabled) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const span = document.createElement("span");
    span.style.cssText = `position:absolute;border-radius:50%;pointer-events:none;width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px;background:radial-gradient(circle,rgba(255,255,255,.45),transparent 70%);transform:scale(0);opacity:.8;transition:transform .5s var(--ease-out),opacity .6s;`;
    b.style.position = "relative";
    b.style.overflow = "hidden";
    b.appendChild(span);
    requestAnimationFrame(() => {
      span.style.transform = "scale(1)";
      span.style.opacity = "0";
    });
    setTimeout(() => span.remove(), 650);
  }, []);

  return (
    <button
      className={clsx("btn", `btn-${variant}`, "focusring", className)}
      onClick={(e) => {
        ripple(e);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
