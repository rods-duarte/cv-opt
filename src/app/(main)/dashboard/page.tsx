"use client";

import { useAuth } from "@/contexts/authContext";
import {
  alpha,
  Box,
  Card,
  CardContent,
  Fade,
  FormControl,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  styled,
  TextField,
  Typography,
} from "@mui/material";
import DescriptionIcon from "@mui/icons-material/Description";
import LoopIcon from "@mui/icons-material/Loop";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SearchIcon from "@mui/icons-material/Search";

import Counter from "@/components/Counter";
import DataGrid from "@/components/DataGrid";
import Button from "@/components/Button";
import useDataGrid from "@/hooks/useDataGrid";
import DataGridFilter from "@/components/DataGridFilter";
import { useState } from "react";

interface Resume {
  id: number;
  title: string;
  company: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  fileUrl: string;
  fileName: string;
}

interface ResumeColumn {
  key: keyof Resume;
  label: string;
  type: "text" | "date";
}

const columns: ResumeColumn[] = [
  { key: "id", label: "ID", type: "text" },
  { key: "title", label: "Title", type: "text" },
  { key: "company", label: "Company", type: "text" },
  { key: "description", label: "Description", type: "text" },
  { key: "status", label: "Status", type: "text" },
  { key: "createdAt", label: "Created At", type: "date" },
  { key: "updatedAt", label: "Updated At", type: "date" },
  { key: "fileName", label: "File Name", type: "text" },
  { key: "fileUrl", label: "File URL", type: "text" },
];
const resumes: Resume[] = [
  {
    id: 1,
    title: "Software Engineer Resume",
    company: "Tech Company",
    description: "A resume tailored for software engineering positions.",
    status: "ongoing",
    createdAt: "2023-10-01",
    updatedAt: "2023-10-05",
    fileUrl: "https://example.com/resume1.pdf",
    fileName: "resume1.pdf",
  },
  {
    id: 2,
    title: "Data Scientist Resume",
    company: "Tech Company",
    description: "A resume tailored for data science positions.",
    status: "ongoing",
    createdAt: "2023-09-15",
    updatedAt: "2023-09-20",
    fileUrl: "https://example.com/resume2.pdf",
    fileName: "resume2.pdf",
  },
  {
    id: 3,
    title: "Product Manager Resume",
    company: "Product Inc",
    description: "A resume tailored for product management positions.",
    status: "ongoing",
    createdAt: "2023-08-10",
    updatedAt: "2023-08-15",
    fileUrl: "https://example.com/resume3.pdf",
    fileName: "resume3.pdf",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const {
    setSearchTerm,
    data,
    searchTerm,
    pendingFilters,
    appliedFilters,
    addFilter,
    applyFilters,
  } = useDataGrid({ initialData: resumes, columns });
  const [openFilter, setOpenFilter] = useState<boolean>(false);

  return (
    <Box
      sx={{
        color: (theme) => theme.palette.text.primary,
        width: "100%",
        minHeight: "100vh",
        marginTop: "80px", // Adjust based on your header height
        marginBottom: 4,
      }}
    >
      <Typography
        variant="h4"
        component="h1"
        sx={{
          padding: 2,
          paddingBottom: 0,
        }}
      >
        Dashboard
      </Typography>
      <Typography
        variant="body1"
        sx={{
          padding: 2,
          paddingTop: 0,
          color: (theme) => theme.palette.text.secondary,
        }}
      >
        Welcome back, {user?.email || "Guest"}!
      </Typography>

      {/* Secao de contadores */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          paddingY: 2,
          justifyContent: "flex-start",
        }}
      >
        <Counter
          title={"Total Resumes"}
          count={resumes.length}
          icon={<DescriptionIcon color="primary" fontSize="medium" />}
        />
        <Counter
          title={"Ongoing Reviews"}
          count={1}
          icon={<LoopIcon color="warning" fontSize="medium" />}
        />
        <Counter
          title={"Success Rate"}
          count="20%"
          icon={<CheckCircleIcon color="success" fontSize="medium" />}
        />
      </Box>

      <Box display={"flex"} alignItems="center" justifyContent="space-between">
        {/* List of resume cards will go here. */}
        <FormControl
          variant="outlined"
          fullWidth
          sx={{ maxWidth: "78%", marginY: 2 }}
        >
          <InputLabel size="small" htmlFor="search-input">
            Buscar
          </InputLabel>
          <OutlinedInput
            id="search-input"
            label="Buscar"
            endAdornment={
              <InputAdornment position="end">
                <SearchIcon />
              </InputAdornment>
            }
            sx={{ borderRadius: "999rem" }}
            size="small"
            onChange={(e) => {
              e.preventDefault();
              setSearchTerm(e.target.value);
            }}
          />
        </FormControl>
        {/* Filter button */}

        <Button
          variant="outlined"
          size="small"
          sx={{
            textTransform: "none",
            marginLeft: 1,
            paddingX: 2,
            position: "relative",
          }}
          onClick={() => setOpenFilter(!openFilter)}
        >
          Filtros
          <Fade in={openFilter} timeout={200}>
            <Box
              sx={{
                display: openFilter ? "block" : "none",
                zIndex: 2,
                position: "absolute",
                right: 0,
                top: "calc(100% + 8px)",
                minWidth: "500px",
                minHeight: "100px",
                padding: 2,
                borderRadius: 2,
                border: "1px solid",
                backdropFilter: "blur(25px)",
                boxShadow: (theme) => theme.shadows[1],
                backgroundColor: (theme) =>
                  alpha(theme.palette.background.paper, 0.5),
                borderColor: (theme) => theme.palette.divider,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <DataGridFilter
                config={[
                  {
                    columnKey: "company",
                    type: "select",
                    options: [...new Set(data.map((item) => item.company))],
                  },
                  {
                    columnKey: "status",
                    type: "select",
                    options: [...new Set(data.map((item) => item.status))],
                  },
                  {
                    columnKey: "createdAt",
                    type: "date",
                  }
                ]}
                pendingFilters={pendingFilters}
                appliedFilters={appliedFilters}
                addFilter={addFilter}
              />
            </Box>
          </Fade>
        </Button>

        <Button
          variant="contained"
          size="small"
          sx={{ textTransform: "none", marginLeft: 1, paddingX: 2 }}
          onClick={() => {
            applyFilters();
            setOpenFilter(false);
          }}
        >
          Aplicar filtros
        </Button>
      </Box>

      <DataGrid data={data} columns={columns} searchTerm={searchTerm} />
    </Box>
  );
}
