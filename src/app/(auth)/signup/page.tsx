"use client";

import { useAuth } from "@/contexts/authContext";
import { useModal } from "@/contexts/modalContext";
import Form from "@/components/Form";
import Spinner from "@/components/Spinner";
import useForm, { FormField, FormStatus } from "@/hooks/useForm";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
}

export default function SignupPage() {
  const { register, user, loading } = useAuth();
  const { openLoadingModal, closeModal } = useModal();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  const registerFields: FormField<RegisterForm>[] = [
    {
      id: "email",
      label: "E-mail",
      type: "email",
      required: true,
      autoComplete: "email",
      width: 12, // Adicionado para preencher a linha inteira do card
    },
    {
      id: "password",
      label: "Senha",
      type: "password",
      required: true,
      autoComplete: "new-password",
      width: 12,
    },
    {
      id: "confirmPassword",
      label: "Confirmar Senha",
      type: "password",
      required: true,
      autoComplete: "new-password",
      width: 12,
      validations: [
        {
          errorMessage: "As senhas não coincidem.",
          validationCallback: (value, formValues) => {
            return value === formValues["password"];
          },
        },
      ],
    },
  ];

  const registerForm = useForm<RegisterForm>({
    fields: registerFields,
    submitCallback: async (formValues) => {
      try {
        openLoadingModal(); 
        const response = await register(
          formValues.email,
          formValues.password,
          formValues.confirmPassword
        );
        console.log("REGISTER RESPONSE PAGE: ", response);
      } catch (error) {
        console.error("REGISTER ERROR PAGE: ", error);
      } finally {
        closeModal(); 
      }
    },
    initialStatus: FormStatus.EDIT,
  });

  if (!loading && user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950 p-4 relative overflow-hidden">
      
      <div className="absolute top-1/2 left-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-800/20 blur-[100px] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-[900px] flex flex-col md:flex-row items-center justify-between gap-10 md:gap-16 animate-in fade-in zoom-in-95 duration-500">
        
        <div className="flex-1 w-full text-center md:text-left">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-100">
            Crie sua conta
          </h1>
          <p className="mt-4 text-base font-light text-neutral-400">
            Cadastre-se para organizar suas experiências e <br className="hidden md:block" />
            se candidatar às melhores vagas de forma inteligente.
          </p>
        </div>

        <div className="flex w-full max-w-[420px] shrink-0 flex-col rounded-3xl border border-neutral-700/50 bg-neutral-900/40 p-8 shadow-2xl backdrop-blur-xl">
          
          <Form
            fields={registerFields}
            formConfig={registerForm}
            submitLabel="Criar conta"
            className="!bg-transparent !p-0 !border-none !shadow-none !backdrop-blur-none"
          />

          {/* Separador */}
          <div className="my-6 flex w-full items-center">
            <div className="h-px flex-1 bg-neutral-800"></div>
            <span className="px-3 text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
              ou
            </span>
            <div className="h-px flex-1 bg-neutral-800"></div>
          </div>

          {/* Botões */}
          <div className="flex w-full flex-col gap-4">
            <Link
              href="/signin"
              className="group relative flex w-full items-center justify-center rounded-xl border border-neutral-700 bg-neutral-800/50 py-3.5 px-6 text-sm font-medium text-neutral-300 transition-all duration-200 hover:border-neutral-500 hover:bg-neutral-700 hover:text-white cursor-pointer"
            >
              Já tenho uma conta
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}