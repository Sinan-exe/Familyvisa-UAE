import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { AdminForm } from "@/components/admin/admin-form";
import { Field, inputClass } from "@/components/admin/ui";
import { signIn } from "@/lib/admin/actions";
import { getStaff, homeFor } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function Login() {
  const staff = await getStaff();
  if (staff) redirect(homeFor(staff.role));

  return (
    <main className="planner-sky flex flex-1 items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-(--shadow-panel) sm:p-8">
        <Image src="/images/logo-mark.webp" alt="" width={44} height={44} className="size-11" />
        <h1 className="mt-5 text-2xl font-bold tracking-[-0.03em]">Sign in to the admin panel</h1>
        <div className="mt-6">
          <AdminForm action={signIn} guard={false} submit="Sign in" working="Signing in…" className="space-y-5 [&_button]:w-full">
            <Field label="Email">
              <input name="email" type="email" required autoComplete="username" className={inputClass} />
            </Field>
            <Field label="Password">
              <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
            </Field>
          </AdminForm>
        </div>
      </div>
    </main>
  );
}
