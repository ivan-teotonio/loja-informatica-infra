'use client';

import { useState } from 'react';
import { Modal } from './modal';

type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  pendingLabel?: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  pendingLabel = 'Processando...',
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function requestClose() {
    if (!saving) onClose();
  }

  async function handleConfirm() {
    setSaving(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Erro ao concluir a operação');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={title} onClose={requestClose}>
      <p className="text-sm text-slate-700">{message}</p>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          data-autofocus
          disabled={saving}
          onClick={requestClose}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={saving}
          className="rounded-md bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-40"
        >
          {saving ? pendingLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
