import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./styles.css";
import { CookieConsent } from "@/components/CookieConsent";
import { WellbeingAssistant } from "@/components/WellbeingAssistant";

export const metadata: Metadata = {
  title: "Wellnest — feel better, one day at a time",
  description: "A connected lifestyle and wellness team for movement, nutrition, and mental wellbeing.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body>{children}<CookieConsent /><WellbeingAssistant /></body></html>;
}
