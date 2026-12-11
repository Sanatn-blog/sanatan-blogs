import { Suspense } from "react";
import type { Metadata } from "next";
import Workspace from "@/components/editor/Workspace";
import EditorSkeleton from "@/components/editor/EditorSkeleton";
import { tiro } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Write an article",
  robots: { index: false },
};

export default function WriteBlogPage() {
  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <Suspense fallback={<EditorSkeleton />}>
          <Workspace />
        </Suspense>
      </div>
    </div>
  );
}
