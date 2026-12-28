"use client";

import Link from "next/link";
import ExerciseProgramme from "@/components/exercise-programme";

export default function ExercisePage() {
  return (
    <>
      <Link href="/journal/more" className="text-sm font-semibold text-leaf hover:underline">
        ‹ More
      </Link>
      <h1 className="mt-2 font-display text-2xl text-ink">Exercise programme</h1>
      <ExerciseProgramme />
    </>
  );
}
