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
  openModal: (content: ReactNode) => void;
  closeModal: () => void;
  openLoadingModal: () => void;
  openErrorModal: (error: string, title?: string) => void;
  content: ReactNode | null;
}

interface Props {
  children: ReactNode;
}

const ModalContext = createContext<IModalContext | null>(null);

export const ModalProvider = ({ children }: Props) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [content, setContent] = useState<ReactNode | null>(null);

  const openModal = useCallback((content: ReactNode) => {
    setIsOpen(true);
    setContent(content);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setContent(null);
  }, []);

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
    setContent(loadingContent);
  }, []);

  const openErrorModal = useCallback((error: string, title: string = 'Error', ) => {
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
    setContent(errorContent);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      openModal,
      closeModal,
      openLoadingModal,
      openErrorModal,
      content,
    }),
    [isOpen, openModal, closeModal, openLoadingModal, content]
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
