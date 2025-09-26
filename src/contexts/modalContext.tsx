"use client";

import {
  createContext,
  useState,
  ReactNode,
  useCallback,
  useMemo,
  useContext,
} from "react";

// 1. Interface atualizada: `handleCloseModal` foi simplificada
interface IModalContext {
  isOpen: boolean;
  canClose: boolean;
  content: ReactNode | null;
  openModal: (content: ReactNode) => void;
  closeModal: () => void;
  openLoadingModal: () => void;
  openErrorModal: (error: string, title?: string) => void;
  handleCloseModal: () => void; // Não precisa mais de `event` e `reason`
}

interface Props {
  children: ReactNode;
}

const ModalContext = createContext<IModalContext | null>(null);

// Componente de Spinner para o Loading Modal (alternativa ao CircularProgress)
const Spinner = () => (
  <svg
    className="h-8 w-8 animate-spin text-sky-400"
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
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);

export const ModalProvider = ({ children }: Props) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [canClose, setCanClose] = useState<boolean>(true);
  const [content, setContent] = useState<ReactNode | null>(null);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    // Um pequeno delay para a animação de saída terminar antes de limpar o conteúdo
    setTimeout(() => {
      setContent(null);
      setCanClose(true); // Reseta para o padrão
    }, 300);
  }, []);

  // 2. Simplificado para apenas verificar se pode fechar
  const handleCloseModal = useCallback(() => {
    if (!canClose) {
      return;
    }
    closeModal();
  }, [canClose, closeModal]);
  
  const openModal = useCallback((newContent: ReactNode, closeable = true) => {
    setContent(newContent);
    setCanClose(closeable);
    setIsOpen(true);
  }, []);

  // 3. openLoadingModal refatorado com Tailwind
  const openLoadingModal = useCallback(() => {
    const loadingContent = (
      <div className="flex flex-col items-center justify-center gap-4 p-4 min-w-[200px]">
        <Spinner />
        <p className="text-lg text-neutral-200">Carregando...</p>
      </div>
    );
    openModal(loadingContent, false); // O modal de loading não pode ser fechado pelo usuário
  }, [openModal]);

  // 4. openErrorModal refatorado com Tailwind
  const openErrorModal = useCallback(
    (error: string, title: string = "Ocorreu um Erro") => {
      const errorContent = (
        <div className="flex flex-col items-center justify-center gap-2 p-4 text-center min-w-[250px]">
          <h3 className="text-xl font-semibold text-red-500">{title}</h3>
          <p className="mt-2 text-neutral-300">{error}</p>
        </div>
      );
      openModal(errorContent, true); // Pode ser fechado
    },
    [openModal]
  );

  const value = useMemo(
    () => ({
      isOpen,
      canClose,
      content,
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