"use client";

import { useModal } from "@/contexts/modalContext";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { useEffect, useState } from "react";

export default function GenericModal() {
  const { isOpen, handleCloseModal, canClose, closeModal, content } =
    useModal();

  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShow(true);
    } else {
      const timer = setTimeout(() => {
        setShow(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen && !show) return null;

  return (
    <div
      onClick={handleCloseModal}
      aria-labelledby="modal-title"
      aria-modal="true"
      role="dialog"
      className={`
        fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60
        transition-opacity duration-300 ease-in-out
        ${show && isOpen ? "opacity-100" : "opacity-0"}
      `}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`
          relative w-full max-w-lg rounded-lg border border-neutral-700 bg-neutral-900/50 
          p-6 shadow-xl backdrop-blur-lg
          transition-all duration-300 ease-in-out
          ${show && isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0"}
        `}
      >
        {canClose && (
          <button
            onClick={closeModal}
            className="absolute right-3 top-3 rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-700 hover:text-white"
            aria-label="Fechar modal"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        )}

        <div className="max-h-[80vh] overflow-y-auto pr-2">{content}</div>
      </div>
    </div>
  );
}
