import { AnimatePresence, motion } from 'motion/react';
import { useEffect, type ReactNode } from 'react';

interface Props {
  open: boolean;
  title?: ReactNode;
  onClose?: () => void;
  wide?: boolean;
  children: ReactNode;
  className?: string;
}

export function Modal({ open, title, onClose, wide, children, className }: Props) {
  useEffect(() => {
    if (!open || !onClose) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className={`modal${wide ? ' modal-wide' : ''}${className ? ' ' + className : ''}`}
            role="dialog"
            aria-modal="true"
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            {(title || onClose) && (
              <div className="modal-head">
                <h2>{title}</h2>
                {onClose && (
                  <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="关闭">
                    ✕
                  </button>
                )}
              </div>
            )}
            <div className="modal-body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
