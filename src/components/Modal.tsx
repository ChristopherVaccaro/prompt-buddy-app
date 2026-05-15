import type { PropsWithChildren, ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps extends PropsWithChildren {
  title: string;
  description?: string;
  footer?: ReactNode;
  onClose: () => void;
}

export const Modal = ({ title, description, footer, onClose, children }: ModalProps) => (
  <div className="modal-backdrop" role="presentation" onClick={onClose}>
    <div
      className="modal-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="modal-header">
        <div>
          <h2 id="modal-title">{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">
          <X size={18} />
        </button>
      </div>
      <div className="modal-body">{children}</div>
      {footer ? <div className="modal-footer">{footer}</div> : null}
    </div>
  </div>
);
