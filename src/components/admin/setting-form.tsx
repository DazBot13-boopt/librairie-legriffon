"use client";

import { useActionState } from "react";
import { saveSettingAction } from "@/app/admin/actions";

export function SettingForm({
  settingKey,
  initialValue,
}: {
  settingKey: string;
  initialValue: string;
}) {
  const [state, formAction, pending] = useActionState(saveSettingAction, undefined);

  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-end gap-3">
      <input type="hidden" name="key" value={settingKey} />
      <div className="min-w-52 flex-1">
        <input
          name="value"
          defaultValue={initialValue}
          placeholder="+229 01 00 00 00 00"
          className="w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-gold bg-gold px-4 py-2 text-sm font-semibold text-bordeaux-dark hover:bg-gold/85 disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
      {state?.message && (
        <p className={`w-full text-sm ${state.success ? "text-green-700" : "text-red-700"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
