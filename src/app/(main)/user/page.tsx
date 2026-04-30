'use client';

import Form from "@/components/Form";
import { useAuth } from "@/contexts/authContext";
import useForm, { FormField } from "@/hooks/useForm";
// page responsible for user profile and config. Here user can see and edit their information.
// The information includes his resume data.
interface UserData {
    name: string;
    email: string;
    phone: string;
    summary: string;
    github: string;
    location: string;
    
    //TODO actually these fields are lists of items
    skills: string;
    experience: string;
    education: string;
    courses: string;
    projects: string;
}

interface ExperienceItem {
    job_title: string;
    company: string;
    start_date: string;
    end_date?: string;
    description: string;
}

interface EducationItem {
    institution: string;
    degree: string;
    period: string;
    description?: string;
}

interface ProjectsItem {
    name: string;
    description: string;
    technologies: string;
    url: string;
}

interface CoursesItem {
    name: string;
    institution: string;
    period: string;
    description?: string;
}

export default function UserPage() {
    const { user } = useAuth();

    const experienceItemFields: FormField<ExperienceItem>[] = [
        {
            id: "job_title",
            label: "Job Title",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "company",
            label: "Company",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "start_date",
            label: "Start Date",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "end_date",
            label: "End Date",
            type: "text",
            required: false,
            width: 6,
        },
        {
            id: "description",
            label: "Description",
            type: "longtext",
            required: true,
            width: 12,
        }
    ]

    const educationItemFields: FormField<EducationItem>[] = [
        {
            id: "institution",
            label: "Institution",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "degree",
            label: "Degree",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "period",
            label: "Period",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "description",
            label: "Description",
            type: "longtext",
            required: false,
            width: 12,
        }
    ];

    const projectsItemFields: FormField<ProjectsItem>[] = [
        {
            id: "name",
            label: "Project Name",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "description",
            label: "Description",
            type: "longtext",
            required: true,
            width: 12,
        },
        {
            id: "technologies",
            label: "Technologies Used",
            type: "tags",
            required: true,
            width: 6,
        },
        {
            id: "url",
            label: "Project URL",
            type: "text",
            required: false,
            autoComplete: "url",
            width: 6,
        }
    ];

    const coursesItemFields: FormField<CoursesItem>[] = [
        {
            id: "name",
            label: "Course Name",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "institution",
            label: "Institution",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "period",
            label: "Period",
            type: "text",
            required: true,
            width: 6,
        },
        {
            id: "description",
            label: "Description",
            type: "longtext",
            required: false,
            width: 12,
        }
    ];

    const userDataFields: FormField<UserData>[] = [
        {
            id: "name",
            label: "Name",
            type: "text",
            required: true,
            autoComplete: "name",
            width: 6,
        },
        {
            id: "email",
            label: "E-mail",
            type: "text",
            required: true,
            autoComplete: "email",
            width: 6,
        },
        {
            id: "phone",
            label: "Phone",
            type: "text",
            required: false,
            autoComplete: "tel",
            width: 6,
        },
        {
            id: "location",
            label: "Location",
            type: "text",
            required: false,
            autoComplete: "address-level2",
            width: 6,
        },
        {
            id: "summary",
            label: "Professional Summary",
            type: "longtext",
            required: false,
            width: 12,
        },
        {
            id: "github",
            label: "GitHub Profile",
            type: "text",
            required: false,
            autoComplete: "url",
            width: 12,
        },
        {
            id: "skills",
            label: "Skills",
            type: "tags",
            required: true,
            width: 12,
        },
        {
            id: "experience",
            label: "Experience",
            type: "repeat",
            required: false,
            width: 12,
            fields: experienceItemFields,
            minItems: 1
        },
        {
            id: "education",
            label: "Education",
            type: "repeat",
            required: false,
            width: 12,
            fields: educationItemFields,
        },
        {
            id: "courses",
            label: "Courses",
            type: "repeat",
            required: false,
            width: 12,
            fields: coursesItemFields,
        },
        {
            id: "projects",
            label: "Projects",
            type: "repeat",
            required: false,
            width: 12,
            fields: projectsItemFields,
        }
    ];

    const userForm = useForm<UserData>({
        fields: userDataFields,
        submitCallback: async (formValues) => {
            try {
                // Here you would typically send the updated user data to your backend
                console.log("Updated User Data: ", formValues);
            } catch (error) {
                console.error("Error updating user data: ", error);
            }
        }
    })
    
    return (
        <div className="flex flex-col items-center justify-center w-full pt-20 px-1.5">
            <h1 className="text-3xl font-bold mb-4">User Profile</h1>
            {user ? (
                <Form fields={userDataFields} formConfig={userForm} submitLabel="Salvar" />
            ) : (
                <p className="text-lg">Loading user information...</p>
            )}
        </div>
    );
}