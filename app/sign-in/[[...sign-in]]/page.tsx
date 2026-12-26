import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <SignIn withSignUp />
      </Suspense>
    </main>
  );
}
