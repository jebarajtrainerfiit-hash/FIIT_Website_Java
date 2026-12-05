import { createPortal } from "react-dom";
import Icon from "./Icon";

// A pop-up box. "open" decides if it is visible; the parent controls it with state.
// createPortal draws the modal at the end of <body> so it always sits above the page.
function Modal({ open, title, onClose, children }) {
  if (!open) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={20} />
        </button>
        <h3>{title}</h3>
        {children}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
