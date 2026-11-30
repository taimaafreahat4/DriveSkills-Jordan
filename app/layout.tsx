import React from "react"
import type { Metadata, Viewport } from "next"
import { Toaster } from "sonner"

import "./globals.css"

import ChatBubble from "@/components/ChatBubble";


export const metadata: Metadata = {
  title: "Driver Skill Assessment",
  description:
    "Professional driving assessment platform for Jordanian drivers. Theory tests, practical evaluations, and interactive training.",

 
}

export const viewport: Viewport = {
  themeColor: "#3B82F6",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      
      
      <body className="font-sans antialiased">
  {children}
  <Toaster position="top-right" richColors />

  {/* 💬 الشات بوت */}
  <ChatBubble />
</body>


    </html>
  )
}



