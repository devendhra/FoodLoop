import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register",
  description: "Join FoodLoop as a food donor or NGO and help turn surplus food into meals.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
