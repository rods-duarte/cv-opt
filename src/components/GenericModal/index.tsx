"use client";

import { useModal } from "@/contexts/modalContext";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { useEffect, useState } from "react";

export default function GenericModal() {
  const { isOpen, handleCloseModal, canClose, closeModal, content, variant } =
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
        fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm
        transition-opacity duration-300 ease-out
        ${show && isOpen ? "opacity-100" : "opacity-0"}
      `}
    >
      {variant === "loading" ? (
        // Render especial para o Modal de loading, sem a caixa padrão e sem o botão de fechar
        <div
          className={`transition-transform duration-300 ease-out ${show && isOpen ? "scale-100" : "scale-90"}`}
        >
          {content}
        </div>
      ) : (
        // Render padrão para os outros tipos de modal
        <div
          onClick={(e) => e.stopPropagation()}
          className={`
            relative w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 
            p-7 shadow-[0_0_40px_rgba(0,0,0,0.5)]
            transition-all duration-300 ease-out
            ${show && isOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-8 scale-95 opacity-0"}
          `}
        >
          {canClose && (
            <button
              onClick={closeModal}
              className="absolute right-4 top-4 rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-white"
              aria-label="Fechar modal"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          )}

          <div className="max-h-[80vh] min-h-[100px] overflow-y-auto pr-2 custom-scrollbar text-neutral-300 text-justify flex items-center justify-center">
            {content}
          </div>
          {canClose && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={closeModal}
                className="rounded-xl border border-neutral-700 bg-neutral-800 px-6 py-3 text-sm font-semibold text-neutral-200 transition-all hover:bg-neutral-700"
              >
                Fechar
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
