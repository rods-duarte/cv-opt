"use client";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center w-full">
      {/* section 1 */}
      <section className="flex flex-col items-center justify-start w-full pt-20 pb-8 h-[calc(100vh-64px)] mt-20">
        <h1 className="text-4xl font-bold text-center w-4/5">
          Otimize seu currículo para a
        </h1>
        <h1 className="text-4xl font-bold text-center w-4/5 text-primary-600">
          próxima vaga
        </h1>
        <p className="text-lg text-center text-gray-500 w-4/5 mt-2">
          Adapte seu currículo para cada candidatura e aumente suas chances de
          sucesso. Cada vaga é única, seu CV também deveria ser.
        </p>
        <button className="w-1/3 h-12 mt-12 rounded-lg bg-gradient-to-r from-primary-600 to-primary-400 text-white font-semibold text-lg shadow-lg hover:from-primary-700 hover:to-primary-500 transition-colors duration-200">
          Criar novo currículo otimizado
        </button>
      </section>

      {/* section 2 */}
      <section className="flex flex-col items-center justify-center w-full py-8">
        <h2 className="text-2xl font-bold w-4/5">Suas Candidaturas ativas</h2>
        <p className="text-lg text-gray-500 w-4/5">
          Acompanhe suas candidaturas e veja como seu currículo se destaca em
          cada uma delas.
        </p>
      </section>
    </div>
  );
}
