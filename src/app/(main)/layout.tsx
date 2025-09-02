import Sidebar from "@/components/Sidebar";
import { Box } from "@mui/material";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box sx={{ display: "flex", width: '100%' }}>
      <Sidebar />
      <main style={{ flexGrow: 1, width: '100%', marginRight: 8 }}>
        {children}
      </main>
    </Box>
  );
}