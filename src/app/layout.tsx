
"use client";

import * as React from "react";
import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider, useFirebase, initiateAnonymousSignIn } from "@/firebase";
import "./globals.css";

// Metadata should be defined in a server component or at the page level,
// but for simplicity in this context we'll leave it.
// export const metadata: Metadata = {
//   title: "Alpantek FinTrack",
//   description: "Financial tracking for Alpantek",
// };


function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { auth, user, isUserLoading } = useFirebase();

  React.useEffect(() => {
    // When the initial user loading is complete and there's no user,
    // and we have an auth instance, initiate a non-blocking anonymous sign-in.
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  return <>{children}</>;
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Alpantek FinTrack</title>
        <meta name="description" content="Financial tracking for Alpantek" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <AuthWrapper>
            <AppShell>{children}</AppShell>
          </AuthWrapper>
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
