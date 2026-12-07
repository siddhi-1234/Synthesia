import React from "react";
import "../../css/common/Modal.css";

// Render a centered modal dialog over a clickable backdrop.
const Modal = ({ children, onClose }) => {
  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {/* Stop clicks inside the dialog from closing the modal. */}
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ position: "relative" }}
      >
        {/* Provide an explicit close button for the modal content. */}
        <button className="modal-close" aria-label="Close" onClick={onClose}>
          ❌
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
