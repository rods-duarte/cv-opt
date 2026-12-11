"use client";

import Spinner from "@/components/Spinner";
import { useAuth } from "@/contexts/authContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function ProtectedRoute(props: P) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathName = usePathname();

    useEffect(() => {
      if (!loading && !user) {
        const hadActiveSession = localStorage.getItem("@app:session") === "active";
        const redirectQuery = pathName ? `?redirect=${encodeURIComponent(pathName)}` : "";

        if (hadActiveSession) {
          localStorage.removeItem("@app:session");
          router.replace(`/session-expired${redirectQuery}`);
        } else {
          router.replace(`/signin${redirectQuery}`);
        }
      }
    }, [loading, user, router, pathName]);

    if (loading) {
      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950">
          <Spinner />
        </div>
      );
    }

    if (!user) {
      return null;
    }

    return <Component {...props} />;
  };
}
