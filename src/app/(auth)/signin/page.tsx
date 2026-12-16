"use client";

import { sanitizeRedirectPath, useAuth } from "@/contexts/authContext";
import { useModal } from "@/contexts/modalContext";
import Form from "@/components/Form";
import Spinner from "@/components/Spinner";
import useForm, { FormField, FormStatus } from "@/hooks/useForm";
import axios from "axios";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_cancelled: "Login com o Google cancelado.",
  google_invalid_state: "Sessão de autenticação expirada. Tente novamente.",
  google_email_unverified: "Sua conta Google precisa ter um e-mail verificado.",
  google_not_configured: "Login com o Google não está configurado no servidor.",
  google_failed: "Não foi possível autenticar com o Google. Tente novamente.",
};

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

function LoginPageContent() {
  const { login, googleLogin, user, loading } = useAuth();
  const { openLoadingModal, closeModal } = useModal();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const oauthErrorCode = searchParams.get("error");
  const oauthErrorMessage = oauthErrorCode
    ? OAUTH_ERROR_MESSAGES[oauthErrorCode] || OAUTH_ERROR_MESSAGES.google_failed
    : null;
  const [isGoogleRedirecting, setIsGoogleRedirecting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(sanitizeRedirectPath(redirectTo, "/"));
    }
  }, [loading, user, router, redirectTo]);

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
        await login(formValues.email, formValues.password, redirectTo);
      } catch (error: unknown) {
        console.error("LOGIN ERROR PAGE: ", error);
        if (axios.isAxiosError(error)) {
          if (error.response?.status === 401) {
            throw new Error("E-mail ou senha inválidos.");
          }
          const detail = error.response?.data?.detail;
          if (typeof detail === "string" && detail.trim()) {
            throw new Error(detail);
          }
        }
        throw new Error("Não foi possível fazer login. Tente novamente mais tarde.");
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
            Faça login para continuar
          </h1>
          <p className="mt-4 text-base font-light text-neutral-400">
            Acesse sua conta para otimizar seu currículo e <br className="hidden md:block" />
            se candidatar às vagas de forma inteligente.
          </p>
        </div>

        <div className="flex w-full max-w-[420px] shrink-0 flex-col rounded-3xl border border-neutral-700/50 bg-neutral-900/40 p-8 shadow-2xl backdrop-blur-xl">
          {oauthErrorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300"
            >
              {oauthErrorMessage}
            </div>
          )}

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

          {/* Botões */}
          <div className="flex w-full flex-col gap-4">
            <button
              type="button"
              disabled={isGoogleRedirecting}
              onClick={() => {
                setIsGoogleRedirecting(true);
                googleLogin(redirectTo);
              }}
              className="group relative flex w-full items-center justify-center rounded-xl border border-neutral-700 bg-neutral-800/50 py-3.5 px-6 text-sm font-medium text-neutral-300 transition-all duration-200 hover:border-neutral-500 hover:bg-neutral-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isGoogleRedirecting ? (
                <Spinner className="h-5 w-5" />
              ) : (
                <>
                  <GoogleIcon className="absolute left-5 transition-transform group-hover:scale-110" />
                  Continuar com o Google
                </>
              )}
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950">
          <Spinner />
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
