import React from "react";
import type { Metadata } from "next";
import { AdminLogClient } from "@/components/AdminLogClient";

export const metadata: Metadata = {
  title: "Offline Order Log — Anas Bake",
  robots: { index: false, follow: false },
};

export default function AdminLogPage() {
  return <AdminLogClient />;
}
