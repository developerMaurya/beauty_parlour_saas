'use client';

import React, { useCallback, useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { ModernModal } from '@/components/shell/ModernModal';

export interface DeleteTarget {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}

/**
 * Reusable safe action hook with unified loading, inline modal error state, and delete confirmation state.
 */
export function useCrudRunner(setMsg: (msg: string) => void, onRefresh: () => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTargetRaw] = useState<DeleteTarget | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const setDeleteTarget = useCallback((target: DeleteTarget | null) => {
    setDeleteError('');
    setDeleteTargetRaw(target);
  }, []);

  const runAction = useCallback(
    async (fn: () => Promise<string | void>, closeModal?: () => void) => {
      setFormError('');
      setBusy(true);
      try {
        const message = await fn();
        if (closeModal) closeModal();
        if (message) setMsg(message);
        await onRefresh();
      } catch (err: any) {
        const errMsg = err?.message || 'Operation failed. Please check server connection.';
        setFormError(errMsg);
        setMsg(errMsg);
      } finally {
        setBusy(false);
      }
    },
    [onRefresh, setMsg],
  );

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteTarget.onConfirm();
      setDeleteTargetRaw(null);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Delete failed. Please try again.';
      setDeleteError(m);
      setMsg(m);
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, onRefresh, setMsg]);

  return {
    busy,
    formError,
    setFormError,
    runAction,
    deleteTarget,
    setDeleteTarget,
    deleteError,
    deleting,
    confirmDelete,
  };
}

export function FormErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
      {message}
    </div>
  );
}

export function AdminConfirmModal({
  target,
  loading,
  error,
  onConfirm,
  onClose,
}: {
  target: DeleteTarget | null;
  loading: boolean;
  error?: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  return (
    <ModernModal
      open={Boolean(target)}
      onClose={() => {
        if (!loading) onClose();
      }}
      title={target?.title || 'Confirm Delete'}
      maxWidth="max-w-md"
    >
      <div className="space-y-4 text-xs">
        {error && <FormErrorBanner message={error} />}
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-rose-900">
          <AlertTriangle size={18} className="shrink-0 text-rose-600 mt-0.5" />
          <p className="m-0 leading-relaxed font-medium">{target?.description}</p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-rose-700 disabled:opacity-50"
          >
            <Trash2 size={13} /> {loading ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </ModernModal>
  );
}
