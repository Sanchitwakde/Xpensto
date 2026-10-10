import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function Modal({
                                  isOpen,
                                  onClose,
                                  title,
                                  description,
                                  children,
                                  footer,
                                  size = 'md',
                              }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose?.();
        };

        document.body.classList.add('modal-open');
        const previouslyFocused = document.activeElement;
        dialogRef.current?.focus();
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.classList.remove('modal-open');
            window.removeEventListener('keydown', handleKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return createPortal(
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={dialogRef} tabIndex="-1">
            <button type="button" className="modal__backdrop" onClick={onClose} aria-label="Close dialog" />

            <div className={`modal__dialog modal__dialog--${size}`}>
                <div className="modal__header">
                    <div>
                        <h3 id="modal-title">{title}</h3>
                        {description ? <p>{description}</p> : null}
                    </div>

                    <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
                        <X size={18} />
                    </button>
                </div>

                <div className="modal__content">{children}</div>

                {footer ? <div className="modal__footer">{footer}</div> : null}
            </div>
        </div>,
        document.body
    );
}
