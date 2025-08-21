"use client";

import {
  alpha,
  Box,
  Card,
  CardContent,
  styled,
  Typography,
} from "@mui/material";

const resumes = [
  {
    id: 1,
    title: "Software Engineer Resume",
    company: "Tech Company",
    description: "A resume tailored for software engineering positions.",
    createdAt: "2023-10-01",
    updatedAt: "2023-10-05",
    fileUrl: "https://example.com/resume1.pdf",
    fileName: "resume1.pdf",
  },
  {
    id: 2,
    title: "Data Scientist Resume",
    company: "Data Corp",
    description: "A resume tailored for data science positions.",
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
    createdAt: "2023-08-10",
    updatedAt: "2023-08-15",
    fileUrl: "https://example.com/resume3.pdf",
    fileName: "resume3.pdf",
  },
];

const StyledCard = styled(Card)(({ theme }) => ({
  width: "30%",
  borderRadius: theme.shape.borderRadius,
  border: "1px solid",
  backdropFilter: "blur(25px)",
  boxShadow: theme.shadows[1],
  backgroundColor: alpha(theme.palette.background.paper, 0.5),
  borderColor: theme.palette.divider,
  padding: theme.spacing(1),
}));

const Resumes = () => {
  return (
    <Box sx={{ padding: 2, display: "flex", flexWrap: "wrap", gap: 2 }}>
      {resumes.map((resume) => (
        <StyledCard
          key={resume.id}
          onClick={() => window.open(resume.fileUrl, "_blank")}
        >
          <CardContent>
            <Typography variant="h6" component="div">
              {resume.title}
            </Typography>
            <Typography color="text.secondary">{resume.company}</Typography>
            {/* <Typography variant="body2" color="text.secondary">
              {resume.description}
            </Typography> */}
            <Typography variant="caption" color="text.secondary">
              Created at: {new Date(resume.createdAt).toLocaleDateString()} |
              Updated at: {new Date(resume.updatedAt).toLocaleDateString()}
            </Typography>
          </CardContent>
        </StyledCard>
      ))}
      {/* card "Create new +" */}
      <StyledCard
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
        onClick={() => alert("Create new resume")}
      >
        <CardContent>
          <Typography variant="h6" component="div" color="primary">
            Create New +
          </Typography>
        </CardContent>
      </StyledCard>
    </Box>
  );
};

export default function Dashboard() {
  return (
    <Box
      sx={{
        color: (theme) => theme.palette.text.primary,
        width: "100%",
        height: "100vh",
        marginTop: "80px", // Adjust based on your header height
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
        Welcome to Optimize CV
      </Typography>
      <Typography
        variant="body1"
        sx={{
          padding: 2,
          paddingTop: 0,
          color: (theme) => theme.palette.text.secondary,
        }}
      >
        Create better CV with AI.
      </Typography>

      {/* Secao Meus curriculos */}
      <Typography
        variant="h5"
        component="h2"
        sx={{
          padding: 2,
          paddingTop: 4,
        }}
      >
        My Resumes
      </Typography>
      {/* List of resume cards will go here. */}
      {resumes.length > 0 ? (
        <Resumes />
      ) : (
        <Box sx={{ padding: 2 }}>
          <Typography variant="body1" color="text.secondary">
            You have no resumes yet. Start creating your first resume!
          </Typography>
        </Box>
      )}
    </Box>
  );
}
