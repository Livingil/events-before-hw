import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export const Header = () => {
  const session = useSession();

  return (
    <header className="flex items-center justify-between py-10">
      <Link href="/" className="flex items-center gap-3 text-slate-900">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-900 bg-slate-900 text-sm font-semibold text-white">
          R
        </span>
        <span className="text-3xl font-semibold leading-none">Result School</span>
      </Link>

      {session.status === "authenticated" ? (
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-lg font-medium text-slate-600"
          >
            {session.data.user.name} →
          </button>
          <Link
            href="/events/create"
            className="rounded-md bg-emerald-500 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-emerald-400"
          >
            Создать событие
          </Link>
        </div>
      ) : (
        <Link href="/api/auth/signin" className="text-lg font-medium text-slate-600">
          Войти →
        </Link>
      )}
    </header>
  );
};
