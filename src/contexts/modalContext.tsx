"use client";

import {
  createContext,
  useState,
  ReactNode,
  useCallback,
  useMemo,
  useContext,
} from "react";
import { XCircleIcon } from "@heroicons/react/24/solid";
import Spinner from "@/components/Spinner";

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

export const ModalProvider = ({ children }: Props) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [canClose, setCanClose] = useState<boolean>(true);
  const [content, setContent] = useState<ReactNode | null>(null);
  const [variant, setVariant] = useState<"default" | "loading">("default");

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setTimeout(() => {
      setContent(null);
      setCanClose(true); 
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
          <div className="flex h-14 w-14 items-center justify-center rounded-full">
            <XCircleIcon className="h-20 w-20 text-red-400 mb-6" />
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