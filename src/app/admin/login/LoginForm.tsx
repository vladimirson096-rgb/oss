"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { Field, Notice, SubmitButton, inputCls } from "@/components/admin/ui";

export function LoginForm() {
  const [state, action] = useActionState(login, null);
  return (
    <form action={action} className="mt-6 grid gap-4">
      <Field label="Пароль">
        <input
          className={inputCls}
          type="password"
          name="password"
          autoComplete="current-password"
          required
          autoFocus
        />
      </Field>
      <Notice state={state} />
      <div>
        <SubmitButton pendingText="Проверяем…">Войти</SubmitButton>
      </div>
    </form>
  );
}
