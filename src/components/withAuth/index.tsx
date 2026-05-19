"use client";

import { useAuth } from "@/contexts/authContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function withAuth(Component: React.ComponentType) {
  return function ProtectedRoute(props: any) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathName = usePathname();

    useEffect(() => {
      if (!loading && !user) {
        const hadActiveSession = localStorage.getItem('@app:session') === 'active';

        if (hadActiveSession) {
          localStorage.removeItem('@app:session');
          router.replace(`/session-expired?redirect=${encodeURIComponent(pathName)}`);
        } else {
          router.replace(`/signin`);
        }
      }
    }, [loading, user, router, pathName]);

    if (loading) {
      return (
        <div className="flex justify-center items-center min-h-[70vh] w-full">
          <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
    }

    if (!user) {
        return null;
    }

    return <Component {...props} />;
  };
}
