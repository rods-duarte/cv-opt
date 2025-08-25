"use client";
import { alpha, Box, IconButton, Modal } from "@mui/material";

import { useModal } from "@/contexts/modalContext";
import CloseIcon from "@mui/icons-material/Close";
import theme from "@/app/theme";

export default function GenericModal() {
  const { isOpen, closeModal, content } = useModal();

  return (
    <Modal
      open={isOpen}
      onClose={closeModal}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
      sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
      disableScrollLock={true}
    >
      <Box
        sx={{
          p: 4,
          borderRadius: 2,
          minWidth: 300,
          maxWidth: "90%",
          maxHeight: "90%",
          backdropFilter: "blur(25px)",
          border: "1px solid",
          borderColor: theme.palette.divider,
          backgroundColor: alpha(theme.palette.background.paper, 0.5),
          boxShadow: theme.shadows[1],
        }}
      >
        <IconButton
          onClick={closeModal}
          sx={{ position: "absolute", top: 8, right: 8 }}
        >
          <CloseIcon />
        </IconButton>

        {content}
      </Box>
    </Modal>
  );
}
