"use client";

import { Box, CircularProgress, Typography } from "@mui/material";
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
  openModal: (content: ReactNode) => void;
  closeModal: () => void;
  openLoadingModal: () => void;
  openErrorModal: (error: string, title?: string) => void;
  handleCloseModal: (event: any, reason: string) => void;
  content: ReactNode | null;
}

interface Props {
  children: ReactNode;
}

const ModalContext = createContext<IModalContext | null>(null);

export const ModalProvider = ({ children }: Props) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [canClose, setCanClose] = useState<boolean>(true);
  const [content, setContent] = useState<ReactNode | null>(null);

  const openModal = useCallback((content: ReactNode) => {
    setIsOpen(true);
    setContent(content);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setContent(null);
  }, []);

  const handleCloseModal = useCallback((event: any, reason: string) => {
    if (reason === "backdropClick" && !canClose) {
      return;
    }
    closeModal();
  }, [canClose, closeModal]);

  const openLoadingModal = useCallback(() => {
    const loadingContent = (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          padding: 4,
          minWidth: 200,
          borderRadius: 2,
        }}
      >
        <CircularProgress color="primary" />
        <Typography variant="body1">Carregando...</Typography>
      </Box>
    );

    setIsOpen(true);
    setCanClose(false);
    setContent(loadingContent);
  }, []);

  const openErrorModal = useCallback((error: string, title: string = 'Error') => {
    const errorContent = (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          padding: 4,
          minWidth: 200,
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" color="error">{title}</Typography>
        <Typography variant="body1">{error}</Typography>
      </Box>
    )
    setIsOpen(true);
    setCanClose(true);
    setContent(errorContent);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      openModal,
      canClose,
      handleCloseModal,
      closeModal,
      openLoadingModal,
      openErrorModal,
      content,
    }),
    [isOpen, openModal, closeModal, canClose, openLoadingModal, content]
  );

  return (
    <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
};
