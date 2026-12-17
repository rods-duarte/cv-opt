"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  EyeSlashIcon,
  KeyIcon,
  ShieldCheckIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import withAuth from "@/components/withAuth";
import Spinner from "@/components/Spinner";
import aiService, { AIStatusResponse } from "@/api/services/aiService";
import {
  clearGeminiApiKey,
  getGeminiApiKeyMeta,
  saveGeminiApiKey,
} from "@/utils/aiSettings";

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

function ConfigApplicationPage() {
  const [apiKey, setApiKey] = useState("");
  const [savedKey, setSavedKey] = useState("");
  const [remember, setRemember] = useState(true);
  const [showKey, setShowKey] = useState(false);
  const [aiStatus, setAiStatus] = useState<AIStatusResponse | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  useEffect(() => {
    const meta = getGeminiApiKeyMeta();
    setApiKey(meta.key);
    setSavedKey(meta.key);
    setRemember(meta.remember);

    aiService
      .getStatus()
      .then((res) => setAiStatus(res.data))
      .catch(() => setAiStatus(null));
  }, []);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setFeedback({
        type: "error",
        message: "Informe uma chave da API Gemini antes de salvar.",
      });
      return;
    }

    saveGeminiApiKey(trimmed, remember);
    setApiKey(trimmed);
    setSavedKey(trimmed);
    setFeedback({
      type: "success",
      message: remember
        ? "Chave salva no navegador (localStorage)."
        : "Chave salva apenas para esta sessão (sessionStorage).",
    });
  };

  const handleTestKey = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setFeedback({
        type: "error",
        message: "Cole sua chave da API Gemini para testar.",
      });
      return;
    }

    setIsTesting(true);
    setFeedback(null);
    try {
      const response = await aiService.testApiKey(trimmed);
      setFeedback({
        type: "success",
        message: response.data.message || "Chave validada com sucesso.",
      });
    } catch (error) {
      const detail = axios.isAxiosError(error)
        ? error.response?.data?.detail
        : undefined;
      setFeedback({
        type: "error",
        message:
          typeof detail === "string" && detail
            ? detail
            : "Não foi possível validar a chave informada.",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleClear = () => {
    clearGeminiApiKey();
    setApiKey("");
    setSavedKey("");
    setFeedback({
      type: "success",
      message: "Chave removida deste navegador.",
    });
  };

  const hasLocalKey = Boolean(savedKey);
  const hasServerKey = Boolean(aiStatus?.has_server_key);
  const isReady = hasLocalKey || hasServerKey;

  return (
    <main className="min-h-screen w-full bg-neutral-950 px-4 pt-24 pb-20">
      <div className="mx-auto w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-neutral-100">
            Configurações de IA
          </h1>
          <p className="mt-2 text-sm font-light text-neutral-400">
            Configure sua própria chave do Google Gemini para gerar e
            otimizar currículos.
          </p>
        </header>

        {/* Status Card */}
        <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/70 px-5 py-4">
          <div className="flex items-center gap-3">
            {isReady ? (
              <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <ExclamationTriangleIcon className="h-5 w-5 shrink-0 text-amber-400" />
            )}
            <div>
              <p className="text-sm font-medium text-neutral-100">
                {hasLocalKey
                  ? "Chave configurada neste navegador"
                  : hasServerKey
                  ? "Usando chave padrão do servidor (conta proprietária)"
                  : "Nenhuma chave configurada"}
              </p>
              <p className="text-xs text-neutral-500">
                {hasLocalKey
                  ? remember
                    ? "Persistida no localStorage deste dispositivo."
                    : "Salva apenas nesta aba (sessionStorage)."
                  : hasServerKey
                  ? "Você também pode informar uma chave própria abaixo para sobrescrever."
                  : "Adicione sua chave gratuita do Google AI Studio para habilitar a IA."}
              </p>
            </div>
          </div>

          {isReady && (
            <Link
              href="/create"
              className="rounded-lg border border-neutral-700 bg-neutral-800/80 px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:border-neutral-600 hover:bg-neutral-800 hover:text-white"
            >
              Nova Candidatura
            </Link>
          )}
        </section>

        {/* Form Card */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-7 shadow-2xl">
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="gemini-api-key"
                  className="text-xs font-semibold uppercase tracking-wider text-neutral-400"
                >
                  Google Gemini API Key
                </label>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-neutral-400 transition-colors hover:text-neutral-100"
                >
                  Gerar chave no AI Studio
                  <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <KeyIcon className="h-4 w-4 text-neutral-500" />
                </div>
                <input
                  id="gemini-api-key"
                  type={showKey ? "text" : "password"}
                  autoComplete="off"
                  spellCheck={false}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="AIzaSy..."
                  className="block w-full rounded-xl border border-neutral-800 bg-neutral-950 py-3 pl-10 pr-11 text-sm font-mono text-neutral-100 placeholder-neutral-600 outline-none transition-colors hover:border-neutral-700 focus:border-neutral-500 focus:ring-2 focus:ring-neutral-800"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? "Ocultar chave" : "Mostrar chave"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-neutral-500 transition-colors hover:text-neutral-200 cursor-pointer"
                >
                  {showKey ? (
                    <EyeSlashIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-neutral-400 select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-700 bg-neutral-950 accent-neutral-100 cursor-pointer"
              />
              <span>
                <span className="font-medium text-neutral-300">
                  Lembrar chave neste navegador
                </span>{" "}
                (desmarcado: fica salva apenas até você fechar a aba).
              </span>
            </label>

            {feedback && (
              <div
                role="alert"
                className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
                  feedback.type === "success"
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/20 bg-rose-500/10 text-rose-300"
                }`}
              >
                {feedback.type === "success" ? (
                  <CheckCircleIcon className="h-4 w-4 shrink-0" />
                ) : (
                  <ExclamationTriangleIcon className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800/80 pt-5">
              <div>
                {hasLocalKey && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-transparent px-3.5 py-2.5 text-xs font-medium text-neutral-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Remover chave
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isTesting || !apiKey.trim()}
                  onClick={handleTestKey}
                  className="inline-flex items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-800/60 px-4 py-2.5 text-xs font-semibold text-neutral-200 transition-colors hover:border-neutral-600 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  {isTesting && <Spinner className="h-3.5 w-3.5" />}
                  {isTesting ? "Testando..." : "Testar chave"}
                </button>

                <button
                  type="submit"
                  disabled={!apiKey.trim()}
                  className="rounded-xl bg-neutral-100 px-5 py-2.5 text-xs font-semibold text-neutral-900 transition-all hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </div>
          </form>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4 text-xs leading-relaxed text-neutral-400">
            <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
            <p>
              <strong className="font-semibold text-neutral-200">
                Privacidade:
              </strong>{" "}
              sua chave fica armazenada apenas no seu navegador e é enviada
              somente no cabeçalho das requisições de otimização de currículo.
              Ela nunca é salva no banco de dados nem registrada em logs do
              servidor.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default withAuth(ConfigApplicationPage);
