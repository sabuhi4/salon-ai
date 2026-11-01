import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-12">
      <div>
        <h1 className="text-2xl font-semibold">Salon AI</h1>
        <p className="text-sm text-neutral-500">Sign in to manage your salon.</p>
      </div>
      <LoginForm />
    </main>
  );
}
