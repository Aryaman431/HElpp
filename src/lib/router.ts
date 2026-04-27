"use client";
import { useRouter as useNextRouter, useParams as useNextParams, usePathname as useNextPathname, useSearchParams as useNextSearchParams } from 'next/navigation';

export function useNavigate() {
  const router = useNextRouter();
  return (path: string | number, options?: { replace?: boolean }) => {
    if (typeof path === 'number') {
      if (path === -1) router.back();
      return;
    }
    if (options?.replace) {
      router.replace(path);
    } else {
      router.push(path);
    }
  };
}

export function useParams() {
  return useNextParams() || {};
}

export function useLocation() {
  const pathname = useNextPathname();
  return { pathname };
}

export function useSearchParams() {
  const params = useNextSearchParams();
  return [params];
}
