"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import TextareaAutosize from "react-textarea-autosize";
import { SparklesIcon, CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/solid";
import { KeyIcon } from "@heroicons/react/24/outline";
import jobApplicationService from "@/api/services/jobApplicationService";
import aiService from "@/api/services/aiService";
import { hasGeminiApiKey } from "@/utils/aiSettings";
import withAuth from "@/components/withAuth";
import { useRouter } from "next/navigation";
import Spinner from "@/components/Spinner";
import axios from "axios";

type PageState = "idle" | "loading" | "success" | "error";

function CreateApplicationPage() {
  const [jobDescription, setJobDescription] = useState("");
  const [pageState, setPageState] = useState<PageState>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [missingApiKey, setMissingApiKey] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (hasGeminiApiKey()) {
      setMissingApiKey(false);
      return;
    }

    aiService
      .getStatus()
      .then((res) => {
        setMissingApiKey(!res.data.has_server_key);
      })
      .catch(() => {
        setMissingApiKey(false);
      });
  }, []);

  const handleGenerate = async () => {
    if (jobDescription.trim().length === 0) return;

    setPageState("loading");

    try {
      const response = await jobApplicationService.createJobApplication(jobDescription);
      
      console.log("🚀 Resposta da IA:", response);
      
      setPageState("success");
    } catch (error: unknown) {
      console.error("Error optimizing CV:", error);

      let apiErrorMessage: string | undefined;
      if (axios.isAxiosError(error)) {
        if (error.code === "ECONNABORTED") {
          apiErrorMessage = "A otimização demorou mais do que o esperado e expirou. Tente novamente.";
        } else if (error.code === "ERR_CANCELED") {
          apiErrorMessage = "A requisição foi cancelada antes de concluir. Tente novamente.";
        } else if (!error.response) {
          apiErrorMessage = "Não foi possível conectar ao servidor. Verifique se o backend está rodando.";
        } else {
          apiErrorMessage = error.response.data?.detail || error.response.data?.message;
        }
      }

      setErrorMessage(`Não foi possível otimizar o currículo. ${apiErrorMessage || "Tente novamente mais tarde."}`);
      setPageState("error");
    }
  };

  return (
    <main className="flex min-h-screen w-full items-start justify-center p-6 pt-24 sm:pt-32 bg-neutral-950">
      <div className="w-full max-w-3xl">
        
        {/* Idle */}
        {pageState === "idle" && (
          <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-8 flex flex-col items-center text-center">
              <h1 className="text-3xl font-bold text-neutral-100 tracking-tight">
                Nova Candidatura
              </h1>
              <p className="mt-3 text-neutral-400 max-w-lg">
                Cole a descrição da vaga abaixo. A IA vai cruzar os requisitos com o seu Perfil e gerar um currículo altamente otimizado.
              </p>
            </div>

            {missingApiKey && (
              <div className="mb-6 flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-5 py-3.5 text-xs text-amber-200">
                <div className="flex items-center gap-2.5">
                  <KeyIcon className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    Configure sua chave gratuita do Google Gemini antes de otimizar.
                  </span>
                </div>
                <Link
                  href="/config"
                  className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 font-semibold text-amber-200 transition-colors hover:bg-amber-400/20"
                >
                  Configurar chave
                </Link>
              </div>
            )}

            <div className="w-full rounded-3xl border border-neutral-800 bg-neutral-900/50 shadow-2xl p-4 transition-all focus-within:border-neutral-600/50 focus-within:bg-neutral-900/80">
              <TextareaAutosize
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Ex: Procuramos um desenvolvedor com experiência em React, TypeScript..."
                minRows={6}
                maxRows={6} 
                className="w-full resize-none border-none bg-transparent p-4 text-base text-neutral-100 placeholder-neutral-600 outline-none custom-scrollbar"
              />
              
              <div className="flex justify-between items-center border-t border-neutral-800/60 pt-4 mt-2 px-2">
                <span className="text-xs text-neutral-500 font-medium">
                  {jobDescription.length} caracteres
                </span>
                <button
                  disabled={jobDescription.trim().length === 0}
                  onClick={handleGenerate}
                  className="flex items-center gap-2 rounded-xl bg-neutral-100 px-6 py-2.5 text-sm font-semibold text-neutral-900 transition-all hover:bg-white active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-white/5"
                >
                  <SparklesIcon className="h-4 w-4" />
                  Otimizar Currículo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {pageState === "loading" && (
          <div className="flex flex-col items-center text-center py-20 animate-in fade-in duration-300">
            <div className="relative mb-8">
              <div className="absolute inset-0 rounded-full"></div>
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full">
                <Spinner />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-neutral-100 mb-2">Analisando o Match...</h2>
            <p className="text-neutral-400">Extraindo requisitos da vaga e reescrevendo suas experiências.</p>
          </div>
        )}

        {/* Success */}
        {pageState === "success" && (
          <div className="flex flex-col items-center text-center py-10 animate-in zoom-in-95 duration-500">
            <CheckCircleIcon className="h-20 w-20 text-emerald-400 mb-6" />
            <h2 className="text-3xl font-bold text-neutral-100 mb-3">Candidatura Criada!</h2>
            <p className="text-neutral-400 max-w-md mb-8">
              O seu currículo foi ajustado com as palavras-chave ideais para esta vaga e já está salvo no seu painel.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setJobDescription("");
                  setPageState("idle");
                }}
                className="rounded-xl border border-neutral-700 bg-neutral-800 px-6 py-3 text-sm font-semibold text-neutral-200 transition-all hover:bg-neutral-700"
              >
                Criar Outra
              </button>
              <button
                onClick={() => router.push("/dashboard")}
                className="rounded-xl bg-neutral-100 px-6 py-3 text-sm font-semibold text-neutral-900 shadow-lg shadow-white/5 transition-all hover:bg-white"
              >
                Ver no Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Error */}
        {pageState === "error" && (
          <div className="flex flex-col items-center text-center py-10 animate-in zoom-in-95 duration-500">
            <XCircleIcon className="h-20 w-20 text-red-400 mb-6" />
            <h2 className="text-3xl font-bold text-neutral-100 mb-3">Algo deu errado</h2>
            <p className="text-neutral-400 max-w-md mb-8">{errorMessage}</p>
            <button
              onClick={() => setPageState("idle")}
              className="rounded-xl border border-neutral-700 bg-neutral-800 px-6 py-3 text-sm font-semibold text-neutral-200 transition-all hover:bg-neutral-700"
            >
              Tentar Novamente
            </button>
          </div>
        )}

      </div>
    </main>
  );
}

export default withAuth(CreateApplicationPage);