"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ComponentProps, type ReactNode } from "react";

type LinkProps = Omit<ComponentProps<typeof NextLink>, "href"> & { to: string };

export function Link({ to, ...props }: LinkProps) {
  return <NextLink href={to} {...props} />;
}

type NavLinkProps = Omit<LinkProps, "className"> & {
  end?: boolean;
  className?: string | ((state: { isActive: boolean }) => string);
  children: ReactNode;
};

export function NavLink({ to, end = false, className, ...props }: NavLinkProps) {
  const pathname = usePathname() || "/";
  const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to.replace(/\/$/, "")}/`);
  const resolvedClassName = typeof className === "function" ? className({ isActive }) : className;
  return <NextLink href={to} className={resolvedClassName} {...props} />;
}

export function useNavigate() {
  const router = useRouter();
  return useCallback((to: string | number, options?: { replace?: boolean }) => {
    if (typeof to === "number") {
      window.history.go(to);
      return;
    }
    if (options?.replace) router.replace(to);
    else router.push(to);
  }, [router]);
}

export function Navigate({ to, replace = false }: { to: string; replace?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (replace) router.replace(to);
    else router.push(to);
  }, [replace, router, to]);
  return null;
}

export function useParams() {
  const pathname = usePathname() || "/";
  const parts = pathname.split("/").filter(Boolean);
  return { id: parts.at(-1) };
}

export function useSearchParams(): [URLSearchParams, (value: Record<string, string>) => void] {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const [params, setParams] = useState(() => new URLSearchParams(typeof window === "undefined" ? "" : window.location.search));

  useEffect(() => {
    const sync = () => setParams(new URLSearchParams(window.location.search));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [pathname]);

  const update = useCallback((value: Record<string, string>) => {
    const next = new URLSearchParams(value);
    const query = next.toString();
    setParams(next);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router]);

  return [params, update];
}
