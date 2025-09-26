import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Container principal que ocupa a tela inteira e centraliza o conteúdo
    <main className="relative flex h-screen w-full items-center justify-center bg-neutral-950 p-4 text-white">
      {/* Logo posicionada no canto superior esquerdo */}
      <div className="absolute left-5 top-5 z-10">
        <Image src="/logo_white.png" alt="Logo" width={25} height={25} />
      </div>

      {/* Container para o conteúdo do formulário (o "Card") */}
      <div className="flex w-full max-w-md flex-col items-center justify-center">
        {children}
      </div>
    </main>
  );
}