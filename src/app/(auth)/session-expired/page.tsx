"use client";

import Spinner from "@/components/Spinner";
import { sanitizeRedirectPath } from "@/contexts/authContext";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function SessionExpiredContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [countdown, setCountdown] = useState(5);

  const rawRedirect = searchParams.get("redirect");
  const safeRedirect = rawRedirect ? sanitizeRedirectPath(rawRedirect, "") : "";
  const signinTarget = safeRedirect
    ? `/signin?redirect=${encodeURIComponent(safeRedirect)}`
    : "/signin";

  useEffect(() => {
    if (countdown <= 0) {
      router.replace(signinTarget);
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, router, signinTarget]);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950 p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-800/20 blur-[100px] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-[900px] flex flex-col md:flex-row items-center justify-between gap-10 md:gap-16 animate-in fade-in zoom-in-95 duration-500">
        <div className="flex-1 w-full text-center md:text-left">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-100">
            Sua sessão expirou
          </h1>
          <p className="mt-4 text-base font-light text-neutral-400">
            Por motivos de segurança, sua sessão foi encerrada.{" "}
            <br className="hidden md:block" />
            Por favor, faça login novamente para continuar otimizando seu
            currículo e se candidatando às vagas.
          </p>
          <p className="mt-6 text-sm font-medium text-neutral-500">
            Redirecionando para a página de login em {countdown} segundos...
          </p>
          <button
            type="button"
            onClick={() => router.replace(signinTarget)}
            className="mt-6 rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-sky-400 active:scale-95 cursor-pointer"
          >
            Fazer login agora
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SessionExpiredPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950">
          <Spinner />
        </div>
      }
    >
      <SessionExpiredContent />
    </Suspense>
  );
}
