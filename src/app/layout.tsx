import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
const inter=Inter({variable:"--font-inter",subsets:["latin","latin-ext"]});
export const metadata:Metadata={title:"Workbase — One workspace. Everything in sync.",description:"A considered workspace for projects, tasks and teams."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body className={inter.variable}>{children}</body></html>}
