"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { quietButton } from "@/components/dashboard/ui";
import { uploadImage } from "@/lib/uploadImage";

export default function CoverField({
  value,
  onChange,
  busy,
  onBusy,
}: {
  value: string;
  onChange: (url: string) => void;
  busy: boolean;
  onBusy: (busy: boolean) => void;
}) {
  const [error, setError] = useState("");

  const upload = async (file?: File) => {
    if (!file || busy) return;
    setError("");
    onBusy(true);
    try {
      onChange(await uploadImage(file));
    } catch (error) {
      setError((error as Error).message);
    } finally {
      onBusy(false);
    }
  };

  return (
    <div>
      <p id="cover-label" className="mb-1.5 text-sm font-medium text-gray-900">
        Cover picture
      </p>
      <label
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          upload(event.dataTransfer.files[0]);
        }}
        className={`relative flex aspect-[3/2] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg text-center focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-orange-600 ${
          value
            ? "bg-gray-100"
            : "border border-dashed border-gray-400 px-6 hover:border-orange-600 hover:bg-orange-50"
        }`}
      >
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          aria-labelledby="cover-label"
          aria-describedby="cover-note"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            upload(file);
          }}
          className="sr-only"
        />
        {value ? (
          <Image
            src={value}
            alt="The cover picture"
            fill
            unoptimized={!value.includes("//res.cloudinary.com/")}
            sizes="(min-width: 1024px) 320px, 100vw"
            className={`object-contain ${busy ? "opacity-40" : ""}`}
          />
        ) : (
          !busy && (
            <>
              <ImagePlus className="h-6 w-6 text-gray-600" aria-hidden />
              <span className="mt-2 font-medium text-gray-900">
                Choose a picture
              </span>
            </>
          )
        )}
        {busy && (
          <span role="status" className="relative font-medium text-gray-900">
            Uploading…
          </span>
        )}
      </label>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p
          id="cover-note"
          role={error ? "alert" : undefined}
          className={`mt-1.5 text-sm ${error ? "text-red-700" : "text-gray-600"}`}
        >
          {error ||
            (value
              ? "Press the picture to change it."
              : "Optional. A wide picture works best.")}
        </p>
        {value && !busy && (
          <button
            type="button"
            onClick={() => onChange("")}
            className={quietButton}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
