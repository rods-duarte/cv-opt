"use client";
import { useState, useEffect, useRef } from "react";
import TextareaAutosize from "react-textarea-autosize";
import { ArrowUpCircleIcon, PaperClipIcon } from "@heroicons/react/24/solid";
import axios from "axios";
import { useAuth } from "@/contexts/authContext";
import jobApplicationService from "@/api/services/jobApplicationService";

type ChatMessage = {
  from: "user" | "bot";
  message: string;
};

export default function CreateApplicationPage() {
  const [jobDescription, setJobDescription] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [canSend, setCanSend] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleAttachClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      setCvFile(file);
    }
  };

  const handleSend = async () => {
    if (jobDescription.trim().length === 0 || !cvFile) return;
    setChatHistory((prevHistory) => [
      ...prevHistory,
      { from: "user", message: jobDescription },
    ]);

    try {
      const formData = new FormData();
      formData.append("job_description", jobDescription);
      formData.append("cv_file", cvFile);
      formData.append("user_id", user?.userId.toString() || "");

      setCanSend(false);

      const response = await jobApplicationService.createJobApplication({
        user_id: user?.userId.toString() || "",
        job_info: jobDescription,
        resume: cvFile,
      });
      
      console.log("🚀 ~ handleSend ~ response:", response)

      // const url = window.URL.createObjectURL(new Blob([response.data]));
      // const link = document.createElement("a");
      // link.href = url;
      // link.setAttribute("download", "optimized_cv.pdf");
      // document.body.appendChild(link);
      // link.click();
      // link.remove();
      // window.URL.revokeObjectURL(url);

      setChatHistory((prevHistory) => [
        ...prevHistory,
        {
          from: "bot",
          message:
            "✅ CV otimizado com sucesso! O download do seu arquivo .docx foi iniciado.",
        },
      ]);
    } catch (error) {
      console.error("Error optimizing CV:", error);
      setChatHistory((prevHistory) => [
        ...prevHistory,
        {
          from: "bot",
          message:
            "❌ Ocorreu um erro ao otimizar o CV. Por favor, tente novamente.",
        },
      ]);
    } finally {
      setCanSend(true);
      setJobDescription("");
    }
  };

  const messageClasses = {
    user: "bg-sky-500 text-white self-end",
    bot: "bg-neutral-700 text-white self-start",
  };

  return (
    <main className="flex h-screen w-full flex-col text-white">
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 pt-17 no-scrollbar"
      >
        <div className="h-full mx-auto flex max-w-3xl flex-col gap-4 no-scrollbar">
          {chatHistory.length === 0 ? (
            <div className="flex w-full items-center justify-center">
              <h1 className="flex justify-center items-center text-center text-3xl font-bold text-white h-full w-full">
                Criar Nova Candidatura
              </h1>
            </div>
          ) : (
            chatHistory.map((msg, index) => (
              <div
                key={index}
                className={`max-w-[80%] rounded-lg p-3 md:p-4 ${
                  messageClasses[msg.from]
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.message}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="w-full flex-shrink-0 p-1 pt-0.5">
        <div className="mx-auto flex w-full max-w-3xl flex-col rounded-2xl border border-neutral-700 bg-neutral-800 p-3">
          <TextareaAutosize
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Cole a descrição da vaga aqui ou converse com o assistente..."
            minRows={1}
            maxRows={8}
            className="w-full resize-none border-none bg-transparent text-base text-white placeholder-neutral-500 outline-none"
          />
          <div className="flex justify-end pt-2">
            <button
              disabled={!canSend || jobDescription.trim().length === 0}
              onClick={handleSend}
            >
              <ArrowUpCircleIcon
                className={`h-8 w-8 cursor-pointer transition-all ${
                  !canSend || jobDescription.trim().length === 0
                    ? "text-neutral-500"
                    : "text-white any-hover:text-sky-400"
                }`}
              />
            </button>
          </div>
          <div className="flex align-center flex-start pt-2 text-xs text-neutral-500">
            <div>
              <input
                type="file"
                accept=".pdf"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleAttachClick}
                className="flex align-bottom p-2 px-3 rounded-full border border-neutral-700 hover:bg-neutral-700 transition-colors hover:cursor-pointer"
              >
                <PaperClipIcon className="h-5 w-5" />
                {cvFile ? (
                  <span className="text-xs text-neutral-400 ml-1">
                    {cvFile.name}
                  </span>
                ) : (
                  <span className="text-xs text-neutral-400 ml-1">
                    Anexar CV (PDF)
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
