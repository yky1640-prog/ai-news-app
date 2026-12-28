import { ClerkProvider, Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI 뉴스 수집기",
  description: "해외 AI 뉴스를 한국어로 모아 보는 앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider
          signInUrl="/sign-in"
          signUpUrl="/sign-in"
          appearance={{ variables: { colorPrimary: "#1d4ed8" } }}
        >
          <header className="flex h-16 items-center justify-between gap-4 border-b border-line bg-surface px-4 sm:px-6">
            <span className="text-lg font-bold text-primary">AI 뉴스 수집기</span>
            <div className="flex items-center gap-4">
              <Suspense>
                <Show when="signed-out">
                  <SignInButton>
                    <button className="cursor-pointer text-sm font-semibold text-primary">로그인</button>
                  </SignInButton>
                  <SignUpButton>
                    <button className="cursor-pointer rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-surface">
                      회원가입
                    </button>
                  </SignUpButton>
                </Show>
                <Show when="signed-in">
                  <UserButton />
                </Show>
              </Suspense>
            </div>
          </header>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
