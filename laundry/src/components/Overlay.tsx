import React from 'react';

interface SideDrawerProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({ isOpen, title, onClose, children, footer }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button className="absolute inset-0 bg-black/30" onClick={onClose} aria-label="Tutup"></button>
      <div className="relative h-full w-full max-w-xl bg-surface-container-lowest shadow-2xl p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold font-headline text-on-surface">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-surface-container-highest text-primary"
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>
        <div className="space-y-6">{children}</div>
        {footer && <div className="mt-8 pt-4 border-t border-outline-variant/20">{footer}</div>}
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  onCancel,
  onConfirm,
  confirmLabel = 'Hapus'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button className="absolute inset-0 bg-black/30" onClick={onCancel} aria-label="Tutup"></button>
      <div className="relative w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-2xl">
        <h3 className="text-lg font-bold font-headline text-on-surface">{title}</h3>
        <p className="text-sm text-on-surface-variant mt-2">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-full bg-error-container text-on-error-container text-xs font-bold"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
