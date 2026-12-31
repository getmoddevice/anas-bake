import React from "react";
import { Hero } from "@/components/Hero";
import { MenuSection } from "@/components/MenuSection";
import { CustomCakeBuilder } from "@/components/CustomCakeBuilder";

export default function HomePage() {
  return (
    <>
      <Hero />
      <MenuSection />
      <CustomCakeBuilder />
    </>
  );
}
