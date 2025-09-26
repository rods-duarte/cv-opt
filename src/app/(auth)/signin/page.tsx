"use client";

import { useAuth } from "@/contexts/authContext";
import { useModal } from "@/contexts/modalContext";
import Form from "@/components/Form";
import useForm, { FormField } from "@/hooks/useForm";
import Link from "next/link"; // Usar Link para navegação

interface LoginForm {
  email: string;
  password: string;
}

// Componente de Ícone do Google (coloque aqui ou importe de outro arquivo)
// Componente para o ícone do Google
const GoogleIcon = (props: React.ComponentProps<"svg">) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    width="24px"
    height="24px"
    {...props}
  >
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12
	c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24
	c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    />
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657
	C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36
	c-5.222,0-9.582-3.443-11.177-8.169l-6.571,4.819C9.656,39.663,16.318,44,24,44z"
    />
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571
	c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    />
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

  // Estilos base para os botões, para evitar repetição
  const buttonBaseStyles =
    "flex w-full max-w-xs items-center justify-center rounded-full py-3 text-md font-medium transition-colors duration-200 normal-case";

  return (
    // Container principal da página
    <div className="flex w-full flex-col items-center">
      <h1 className="text-center text-3xl font-normal text-neutral-100">
        Faça login para continuar
      </h1>
      <p className="mb-6 mt-2 text-center text-base font-light text-neutral-400">
        Acesse sua conta para otimizar seu currículo e <br />
        se candidatar às vagas.
      </p>

      {/* ATENÇÃO: Este componente e o hook useForm precisam ser adaptados 
        para renderizar inputs estilizados com Tailwind, em vez de Material-UI.
      */}
      <Form
        fields={loginFields}
        formConfig={loginForm}
        submitLabel="Continuar"
      />

      {/* Divisor "ou" */}
      <div className="my-6 flex w-full max-w-xs items-center gap-2">
        <div className="h-px flex-grow bg-neutral-700"></div>
        <span className="select-none text-xs text-neutral-500">ou</span>
        <div className="h-px flex-grow bg-neutral-700"></div>
      </div>

      {/* Botão de login com Google */}
      <button
        onClick={() => {}}
        className={`${buttonBaseStyles} relative border border-neutral-600 bg-transparent text-white shadow-sm hover:border-neutral-400 hover:bg-neutral-800`}
      >
        <GoogleIcon className="absolute left-4" />
        Continuar com o Google
      </button>

      {/* Botão para criar nova conta (usando Link do Next.js) */}
      <Link
        href="/signup"
        className={`${buttonBaseStyles} mt-4 border border-neutral-600 bg-transparent text-white hover:bg-neutral-800`}
      >
        Criar nova conta
      </Link>
    </div>
  );
}
