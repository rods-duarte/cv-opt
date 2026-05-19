"use client";

import { useAuth } from "@/contexts/authContext";
import { useModal } from "@/contexts/modalContext";
import Form from "@/components/Form";
import useForm, { FormField } from "@/hooks/useForm";
import Link from "next/link";

interface LoginForm {
  email: string;
  password: string;
}

const GoogleIcon = (props: React.ComponentProps<"svg">) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    width="20px"
    height="20px"
    {...props}
  >
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12 c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24 c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657 C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36 c-5.222,0-9.582-3.443-11.177-8.169l-6.571,4.819C9.656,39.663,16.318,44,24,44z" />
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571 c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
  </svg>
);

export default function LoginPage() {
  const { login } = useAuth();
  const { openLoadingModal, closeModal } = useModal();

  const loginFields: FormField<LoginForm>[] = [
    {
      id: "email",
      label: "E-mail",
      type: "email",
      required: true,
      autoComplete: "email",
    },
    {
      id: "password",
      label: "Senha",
      type: "password",
      required: true,
      autoComplete: "current-password",
    },
  ];

  const loginForm = useForm<LoginForm>({
    fields: loginFields,
    submitCallback: async (formValues) => {
      try {
        openLoadingModal();
        const response = await login(formValues.email, formValues.password);
        console.log("LOGIN RESPONSE PAGE: ", response);
      } catch (error: any) {
        console.error("LOGIN ERROR PAGE: ", error);
        if (error?.status === 401) {
          throw new Error("Email ou senha inválidos.");
        }
      } finally {
        closeModal();
      }
    },
  });

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950 p-4 relative overflow-hidden">
      
      {/* Brilho de Fundo */}
      <div className="absolute top-1/2 left-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-800/20 blur-[100px] pointer-events-none"></div>

      {/* Container Principal: flex-col (Mobile) -> md:flex-row (Desktop) */}
      <div className="relative z-10 w-full max-w-[900px] flex flex-col md:flex-row items-center justify-between gap-10 md:gap-16 animate-in fade-in zoom-in-95 duration-500">
        
        {/* LADO ESQUERDO: Textos */}
        <div className="flex-1 w-full text-center md:text-left">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-100">
            Faça login para continuar
          </h1>
          <p className="mt-4 text-base font-light text-neutral-400">
            Acesse sua conta para otimizar seu currículo e <br className="hidden md:block" />
            se candidatar às vagas de forma inteligente.
          </p>
        </div>

        {/* LADO DIREITO: A Caixa Flutuante (Glassmorphism) */}
        <div className="flex w-full max-w-[420px] shrink-0 flex-col rounded-3xl border border-neutral-700/50 bg-neutral-900/40 p-8 shadow-2xl backdrop-blur-xl">
          
          {/* Formulário */}
          <Form
            fields={loginFields}
            formConfig={loginForm}
            submitLabel="Continuar"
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

          {/* Botões Empilhados */}
          <div className="flex w-full flex-col gap-4">
            
            <button
              onClick={() => {}}
              className="group relative flex w-full items-center justify-center rounded-xl border border-neutral-700 bg-neutral-800/50 py-3.5 px-6 text-sm font-medium text-neutral-300 transition-all duration-200 hover:border-neutral-500 hover:bg-neutral-700 hover:text-white cursor-pointer"
            >
              <GoogleIcon className="absolute left-5 transition-transform group-hover:scale-110" />
              Continuar com o Google
            </button>

            <Link
              href="/signup"
              className="flex w-full items-center justify-center rounded-xl border border-neutral-800 bg-transparent py-3.5 px-6 text-sm font-medium text-neutral-400 transition-all duration-200 hover:border-neutral-600 hover:bg-neutral-800/30 hover:text-white"
            >
              Criar nova conta
            </Link>

          </div>
        </div>

      </div>
    </div>
  );
}