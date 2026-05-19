"use client";

import {
  createContext,
  useState,
  ReactNode,
  useCallback,
  useMemo,
  useContext,
} from "react";

interface IModalContext {
  isOpen: boolean;
  canClose: boolean;
  content: ReactNode | null;
  openModal: (content: ReactNode) => void;
  closeModal: () => void;
  openLoadingModal: () => void;
  openErrorModal: (error: string, title?: string) => void;
  handleCloseModal: () => void; 
  variant: "default" | "loading"
}

interface Props {
  children: ReactNode;
}

const ModalContext = createContext<IModalContext | null>(null);

const Spinner = () => (
  <svg
    className="h-10 w-10 animate-spin text-white"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-90"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);

export const ModalProvider = ({ children }: Props) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [canClose, setCanClose] = useState<boolean>(true);
  const [content, setContent] = useState<ReactNode | null>(null);
  const [variant, setVariant] = useState<"default" | "loading">("default");

  const closeModal = useCallback(() => {
    setIsOpen(false);
    // Um pequeno delay para a animação de saída terminar antes de limpar o conteudo
    setTimeout(() => {
      setContent(null);
      setCanClose(true); // Reseta para o padrão
      setVariant("default");
    }, 300);
  }, []);

  const handleCloseModal = useCallback(() => {
    if (!canClose) {
      return;
    }
    closeModal();
  }, [canClose, closeModal]);
  
  const openModal = useCallback((newContent: ReactNode, closeable = true) => {
    setContent(newContent);
    setCanClose(closeable);
    setVariant("default");
    setIsOpen(true);
  }, []);

  // 3. openLoadingModal refatorado com Tailwind
  const openLoadingModal = useCallback(() => {
    setContent(<Spinner />);
    setCanClose(false);
    setVariant("loading");
    setIsOpen(true);
  }, []);

const openErrorModal = useCallback(
    (error: string, title: string = "Ocorreu um Erro") => {
      const errorContent = (
        <div className="flex flex-col items-center justify-center gap-3 p-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 mb-2">
            <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-neutral-100">{title}</h3>
          <p className="text-sm text-neutral-400">{error}</p>
        </div>
      );
      openModal(errorContent, true);
    },
    [openModal]
  );

  const value = useMemo(
    () => ({
      isOpen,
      canClose,
      content,
      variant,
      openModal,
      closeModal,
      handleCloseModal,
      openLoadingModal,
      openErrorModal,
    }),
    [
      isOpen,
      canClose,
      content,
      variant,
      openModal,
      closeModal,
      handleCloseModal,
      openLoadingModal,
      openErrorModal,
    ]
  );

  return (
    <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal deve ser usado dentro de um ModalProvider");
  }
  return context;
};