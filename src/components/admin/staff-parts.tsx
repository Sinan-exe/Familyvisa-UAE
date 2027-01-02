"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import { addStaff, setStaffPassword } from "@/lib/admin/actions";
import type { FormAction } from "@/lib/admin/form";
import { MIN_PASSWORD, ROLES, type StaffMember } from "@/lib/admin/types";
import { AdminForm, useAdminForm } from "./admin-form";
import { Field, inputClass, Panel, primaryButton, quietButton } from "./ui";

export function StaffFields({ person }: { person?: StaffMember }) {
  return (
    <>
      <Field label="Name" hint="Shown on the notes they write.">
        <input name="name" required maxLength={100} autoComplete="off" defaultValue={person?.name} className={inputClass} />
      </Field>
      {!person && (
        <Field label="Email" hint="They sign in with this.">
          <input name="email" type="email" required maxLength={254} autoComplete="off" className={inputClass} />
        </Field>
      )}
      <fieldset>
        <legend className="font-medium">What they can open</legend>
        <div className="mt-1.5 overflow-hidden rounded-lg border border-ink/20 bg-white">
          {ROLES.map(({ id, label, text }) => (
            <label
              key={id}
              className="flex cursor-pointer items-start gap-3 border-t border-line px-4 py-3 transition-[background-color] duration-150 first:border-0 hover:bg-mist has-checked:bg-highlight"
            >
              <input type="radio" name="role" value={id} required defaultChecked={person?.role === id} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-palm" />
              <span>
                <span className="block font-medium">{label}</span>
                <span className="block text-[0.9375rem] text-ink-soft">{text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}

// Without letters and numbers that look alike, because people read these out.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

function newPassword() {
  const picks: string[] = [];
  while (picks.length < 12) {
    for (const byte of crypto.getRandomValues(new Uint8Array(24))) {
      // Skipping the uneven end keeps every letter equally likely.
      if (byte < LETTERS.length * 8 && picks.length < 12) picks.push(LETTERS[byte % LETTERS.length]);
    }
  }
  return picks.join("").replace(/(.{4})(?=.)/g, "$1-");
}

/** Visible on purpose: the admin has to pass it on. */
function PasswordField() {
  const input = useRef<HTMLInputElement>(null);
  const { touch } = useAdminForm();
  return (
    <div>
      <Field label="Password" hint={`At least ${MIN_PASSWORD} characters. They can change it after signing in.`}>
        <input ref={input} name="password" required minLength={MIN_PASSWORD} maxLength={72} autoComplete="off" autoCapitalize="none" spellCheck={false} className={inputClass} />
      </Field>
      <button
        type="button"
        onClick={() => {
          input.current!.value = newPassword();
          touch();
        }}
        className={`${quietButton} mt-3`}
      >
        <KeyRound size={18} aria-hidden />
        Create one for me
      </button>
    </div>
  );
}

type Login = { name: string; email: string; password: string };

/** The password can't be looked up later, so this is the moment to copy it. */
function LoginDetails({ login, title, children }: { login: Login; title: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `Sign in: ${location.origin}/admin/login\nEmail: ${login.email}\nPassword: ${login.password}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFailed(true);
    }
  };

  return (
    <Panel title={title} text="Send them these details now. The password isn’t shown again.">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 rounded-lg bg-mist px-4 py-4">
        <dt className="text-ink-soft">Email</dt>
        <dd className="break-all">{login.email}</dd>
        <dt className="text-ink-soft">Password</dt>
        <dd className="font-medium break-all">{login.password}</dd>
      </dl>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" autoFocus onClick={copy} className={primaryButton}>
          {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          {copied ? "Copied" : "Copy sign-in details"}
        </button>
        {children}
      </div>
      <p role="status" className="mt-3 text-[0.9375rem] text-ink-soft empty:hidden">
        {failed && "Copying didn’t work. Select the details above and copy them."}
      </p>
    </Panel>
  );
}

export function AddStaff() {
  const [added, setAdded] = useState<Login>();
  const add: FormAction = async (form) => {
    const result = await addStaff(form);
    if (!result.error) {
      const value = (field: string) => String(form.get(field)).trim();
      setAdded({ name: value("name"), email: value("email").toLowerCase(), password: String(form.get("password")) });
    }
    return result;
  };

  if (added) {
    return (
      <LoginDetails login={added} title={`${added.name} can sign in now`}>
        <button type="button" onClick={() => setAdded(undefined)} className={quietButton}>
          Add someone else
        </button>
        <Link href="/admin/staff" className={quietButton}>
          Back to staff
        </Link>
      </LoginDetails>
    );
  }
  return (
    <Panel>
      <AdminForm action={add} submit="Add person" working="Adding…">
        <StaffFields />
        <PasswordField />
      </AdminForm>
    </Panel>
  );
}

export function StaffPassword({ person }: { person: StaffMember }) {
  const [password, setPassword] = useState<string>();
  const change: FormAction = async (form) => {
    const result = await setStaffPassword(form);
    if (!result.error) setPassword(String(form.get("password")));
    return result;
  };

  if (password) {
    return (
      <LoginDetails login={{ ...person, password }} title="Password changed">
        <button type="button" onClick={() => setPassword(undefined)} className={quietButton}>
          Done
        </button>
      </LoginDetails>
    );
  }
  return (
    <Panel title="Set a new password" text={`Use this if ${person.name} forgot theirs. They are signed out everywhere.`}>
      <AdminForm action={change} submit="Change password" working="Changing…">
        <input type="hidden" name="id" value={person.user_id} />
        <PasswordField />
      </AdminForm>
    </Panel>
  );
}
