"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/actions";
import { btn, FieldWrap, Input } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    loginAction,
    undefined,
  );
  return (
    <form action={action} className="space-y-5" noValidate>
      <FieldWrap id="email" label="Email">
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          invalid={!!state?.error}
        />
      </FieldWrap>
      <FieldWrap id="password" label="Contraseña">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          invalid={!!state?.error}
        />
      </FieldWrap>
      {state?.error && (
        <p role="alert" className="text-sm text-red-hi">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={`${btn.primary} w-full`}
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
