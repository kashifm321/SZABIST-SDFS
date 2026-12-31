'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { CircleCheck, CircleAlert, TriangleAlert } from 'lucide-react';

export function Toaster(props: ToasterProps) {
  return (
    <Sonner position="top-right" theme="light" closeButton richColors duration={4000}
      className="toaster group" toastOptions={{ className: 'font-sans' }}
      icons={{ success: <CircleCheck size={18} />, error: <CircleAlert size={18} />, warning: <TriangleAlert size={18} /> }}
      {...props} />
  );
}
