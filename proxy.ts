import { clerkMiddleware } from "@clerk/nextjs/server";

// 경로 보호는 여기서 하지 않는다. 각 페이지와 Server Action에서 auth.protect()를 호출한다.
export default clerkMiddleware({ signInUrl: "/sign-in", signUpUrl: "/sign-in" });

export const config = {
  matcher: [
    // Next.js 내부 경로와 정적 파일은 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    // Clerk 프런트엔드 API 경로
    "/__clerk/(.*)",
  ],
};
