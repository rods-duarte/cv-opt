'use client';

import profileService from "@/api/services/profileService";
import Form from "@/components/Form";
import withAuth from "@/components/withAuth";
import { useAuth } from "@/contexts/authContext";
import { useModal } from "@/contexts/modalContext";
import useForm, { FormField } from "@/hooks/useForm";
import { useEffect, useState } from "react";

interface UserData {
    name: string;
    email: string;
    phone: string;
    summary: string;
    github: string;
    location: string;
    skills: string[];
    experience: ExperienceItem[];
    education: EducationItem[];
    courses: CoursesItem[];
    projects: ProjectsItem[];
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
    technologies: string[];
    url: string;
}

interface CoursesItem {
    name: string;
    institution: string;
    period: string;
    description?: string;
}

function UserPage() {
    const { user } = useAuth();
    const { openErrorModal, closeModal, openLoadingModal, openModal } = useModal();

    const experienceItemFields: FormField<ExperienceItem>[] = [
        { id: "job_title", label: "Job Title", type: "text", required: true, width: 6, placeholder: "Ex: Software Engineer" },
        { id: "company", label: "Company", type: "text", required: true, width: 6, placeholder: "Ex: Company Name" },
        { id: "start_date", label: "Start Date", type: "text", required: true, width: 6, placeholder: "Ex: 2020-01-01" },
        { id: "end_date", label: "End Date", type: "text", required: false, width: 6, placeholder: "Ex: 2021-01-01" },
        { id: "description", label: "Description", type: "longtext", required: true, width: 12, placeholder: "Ex: Describe your responsibilities and achievements..." }
    ];

    const educationItemFields: FormField<EducationItem>[] = [
        { id: "institution", label: "Institution", type: "text", required: true, width: 6, placeholder: "Ex: University Name" },
        { id: "degree", label: "Degree", type: "text", required: true, width: 6, placeholder: "Ex: Bachelor's Degree" },
        { id: "period", label: "Period", type: "text", required: true, width: 6, placeholder: "Ex: 2016-2020" },
        { id: "description", label: "Description", type: "longtext", required: false, width: 12, placeholder: "Ex: Describe your academic achievements..." }
    ];

    const projectsItemFields: FormField<ProjectsItem>[] = [
        { id: "name", label: "Project Name", type: "text", required: true, width: 6, placeholder: "Ex: Project Name" },
        { id: "description", label: "Description", type: "longtext", required: true, width: 12, placeholder: "Ex: Describe your project..." },
        { id: "technologies", label: "Technologies Used", type: "tags", required: true, width: 6, placeholder: "Ex: React, Node.js, PostgreSQL" },
        { id: "url", label: "Project URL", type: "text", required: false, autoComplete: "url", width: 6, placeholder: "Ex: https://github.com/user/project" }
    ];

    const coursesItemFields: FormField<CoursesItem>[] = [
        { id: "name", label: "Course Name", type: "text", required: true, width: 6, placeholder: "Ex: Course Name" },
        { id: "institution", label: "Institution", type: "text", required: true, width: 6, placeholder: "Ex: Institution Name" },
        { id: "period", label: "Period", type: "text", required: true, width: 6, placeholder: "Ex: 2020-2021" },
        { id: "description", label: "Description", type: "longtext", required: false, width: 12, placeholder: "Ex: Describe your course..." }
    ];

    const userDataFields: FormField<UserData>[] = [
        { id: "name", label: "Name", type: "text", required: true, autoComplete: "name", width: 6, placeholder: "Ex: John Doe" },
        { id: "email", label: "E-mail", type: "text", required: true, autoComplete: "email", width: 6, placeholder: "Ex: john.doe@example.com" },
        { id: "phone", label: "Phone", type: "text", required: false, autoComplete: "tel", width: 6, placeholder: "Ex: (11) 99999-9999" },
        { id: "location", label: "Location", type: "text", required: false, autoComplete: "address-level2", width: 6, placeholder: "Ex: São Paulo, Brazil" },
        { id: "summary", label: "Professional Summary", type: "longtext", required: false, width: 12, placeholder: "Ex: Describe your professional background..." },
        { id: "github", label: "GitHub Profile", type: "text", required: false, autoComplete: "url", width: 12, placeholder: "Ex: https://github.com/user" },
        { id: "skills", label: "Skills", type: "tags", required: true, width: 12, placeholder: "Ex: JavaScript, React, Node.js" },
        { id: "experience", label: "Experience", type: "repeat", required: false, width: 12, fields: experienceItemFields, minItems: 1, itemLabel: "Experience" },
        { id: "education", label: "Education", type: "repeat", required: false, width: 12, fields: educationItemFields, minItems: 1, itemLabel: "Education" },
        { id: "courses", label: "Courses", type: "repeat", required: false, width: 12, fields: coursesItemFields, itemLabel: "Course" },
        { id: "projects", label: "Projects", type: "repeat", required: false, width: 12, fields: projectsItemFields, itemLabel: "Project" }
    ];

    const userForm = useForm<UserData>({
        fields: userDataFields,
        submitCallback: async (formValues) => {
            try {
                openLoadingModal();
                await profileService.updateUserProfile(formValues);
                openModal("Profile updated successfully!");
                
                console.log("Updated User Data: ", formValues);
            } catch (error) {
                console.error("Error updating user data: ", error);
                openErrorModal("Error updating profile. Please try again later.");
            }
        }
    });
    console.log("🚀 ~ UserPage ~ userForm:", userForm)

    const [isFetching, setIsFetching] = useState(false);
    useEffect(() => {
        if (user) {
            setIsFetching(true);
            profileService.getUserProfile().then(response => {
                const data = response.data;
                if (data) {
                    userForm.setFormValues(data);
                } else {
                    userForm.setValue("email", user.email);
                }
            }).catch(error => {
                
                if (error.response?.status === 404) {
                    userForm.setValue("email", user.email);
                    return;
                }

                console.error("Error fetching user profile: ", error);
                openErrorModal("Error fetching user profile. Please try again later.");
            }).finally(() => {
                setIsFetching(false);
            })
        }
    }, [user]);
    
    return (
        <div className="min-h-screen w-full bg-neutral-950 pb-20">
            {/* Cabeçalho da Página */}
            <div className="w-full bg-neutral-900/50 border-b border-neutral-800 pt-20 pb-10 px-6 sm:px-12 mb-10">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl sm:text-4xl font-bold text-neutral-100 tracking-tight">
                        Seu Perfil
                    </h1>
                    <p className="mt-3 text-sm sm:text-base text-neutral-400 max-w-2xl">
                        Mantenha suas informações pessoais e seu currículo atualizados. Estes dados serão utilizados para gerar suas aplicações automaticamente.
                    </p>
                </div>
            </div>

            {/* Container do Formulário */}
            <div className="max-w-4xl mx-auto flex flex-col items-center">
                {!user || isFetching ? (
                    <div className="flex flex-col items-center justify-center py-20 opacity-60 animate-pulse">
                        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-sm font-medium text-neutral-400 tracking-widest uppercase">
                            Carregando informações...
                        </p>
                    </div>
                ) : (
                    <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
                        <Form 
                            fields={userDataFields} 
                            formConfig={userForm} 
                            submitLabel="Salvar Alterações" 
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

export default withAuth(UserPage);