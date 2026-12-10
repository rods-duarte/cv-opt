import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (    
    <main className="relative flex min-h-screen w-full items-center justify-center bg-neutral-950 text-white">
      
      <div className="absolute left-5 top-5 z-10">
        <Image src="/logos/fibonacci-nautilus.svg" alt="Logo" width={25} height={25} />
      </div>

      <div className="flex w-full flex-col items-center justify-center">
        {children}
      </div>
    </main>
  );
}