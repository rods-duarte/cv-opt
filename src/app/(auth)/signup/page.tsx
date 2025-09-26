"use client";

import Form from "@/components/Form";
import { useAuth } from "@/contexts/authContext";
import useForm, { FormField } from "@/hooks/useForm";
import Link from "next/link";

interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
}

export default function SignupPage() {
  const { register } = useAuth();

  const registerFields: FormField<RegisterForm>[] = [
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
      autoComplete: "new-password",
    },
    {
      id: "confirmPassword",
      label: "Confirmar Senha",
      type: "password",
      required: true,
      autoComplete: "new-password",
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
        const response = await register(
          formValues.email,
          formValues.password,
          formValues.confirmPassword
        );
        console.log("REGISTER RESPONSE PAGE: ", response);
      } catch (error) {
        console.error("REGISTER ERROR PAGE: ", error);
      }
    },
  });

  const buttonBaseStyles =
    "flex w-full max-w-xs items-center justify-center rounded-full py-3 text-md font-medium transition-colors duration-200 normal-case";

  return (
    <div className="flex w-full flex-col items-center">
      <h1 className="text-center text-3xl font-normal text-neutral-100">
        Criar usuário
      </h1>
      <p className="mb-6 mt-2 text-center text-base font-light text-neutral-400">
        Cadastre-se para otimizar seu currículo e<br />
        se candidatar às vagas.
      </p>

      {/* Nosso componente Form já refatorado, funcionando perfeitamente */}
      <Form
        fields={registerFields}
        formConfig={registerForm}
        submitLabel="Continuar"
      />

      {/* Divisor "ou" */}
      <div className="my-6 flex w-full max-w-xs items-center gap-2">
        <div className="h-px flex-grow bg-neutral-700"></div>
        <span className="select-none text-xs text-neutral-500">ou</span>
        <div className="h-px flex-grow bg-neutral-700"></div>
      </div>

      {/* Link para a página de login */}
      <Link
        href="/signin"
        className={`${buttonBaseStyles} mt-0 border border-neutral-600 bg-transparent text-white hover:bg-neutral-800`}
      >
        Já tenho uma conta
      </Link>
    </div>
  );
}