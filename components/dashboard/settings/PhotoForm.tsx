"use client";

import { useRef, useState } from "react";
import Avatar from "@/components/articles/Avatar";
import ImageCropper from "@/components/ImageCropper";
import { useAuth } from "@/hooks/useAuth";
import { callApi } from "@/lib/callApi";
import { secondaryButton } from "../ui";
import { Section, StatusText, type Status } from "./Section";

export default function PhotoForm() {
  const { user, updateUser } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>();

  if (!user) return null;

  const upload = async (photo: Blob) => {
    setFile(undefined);
    setSaving(true);
    setStatus(undefined);
    try {
      const form = new FormData();
      form.append("avatar", photo, "avatar.jpg");
      const { avatar } = await callApi<{ avatar: string }>(
        "/api/profile/avatar",
        "POST",
        form,
      );
      updateUser({ avatar });
      setStatus({ ok: true, text: "Photo updated." });
    } catch (error) {
      setStatus({ ok: false, text: (error as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Section id="photo" title="Photo">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar name={user.name} src={user.avatar} size={96} />
        <div className="space-y-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => inputRef.current?.click()}
            className={secondaryButton}
          >
            {saving ? "Uploading..." : "Choose a photo"}
          </button>
          <StatusText status={status} />
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          aria-label="Photo"
          className="hidden"
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            // So that choosing the same file again still counts as a change.
            event.target.value = "";
            setStatus(undefined);
            if (chosen) setFile(chosen);
          }}
        />
      </div>
      {file && (
        <ImageCropper
          file={file}
          onDone={upload}
          onCancel={() => setFile(undefined)}
          onError={(text) => {
            setFile(undefined);
            setStatus({ ok: false, text });
          }}
        />
      )}
    </Section>
  );
}
