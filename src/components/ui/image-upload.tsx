"use client";

import { useRef, useState } from "react";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function ImageUpload({
  onImageSelected,
  disabled = false,
}: {
  onImageSelected: (url: string) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const busy = disabled || uploading;

  const handleFile = async (file: File) => {
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 2MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload/profile-image", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Image upload failed.");
      }

      const data = (await response.json()) as { secure_url?: unknown };
      if (typeof data.secure_url !== "string") {
        throw new Error("Image upload failed.");
      }

      setPreview(data.secure_url);
      onImageSelected(data.secure_url);
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void handleFile(file);
          }
          event.target.value = "";
        }}
      />

      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? "Uploading..." : preview ? "Change image" : "Upload image"}
        </Button>

        {preview ? (
          <img
            src={preview}
            alt="Service preview"
            className="h-16 w-24 rounded-md border border-border object-cover"
          />
        ) : (
          <span className="text-xs text-muted-foreground">
            JPG, PNG, WEBP or GIF. Max 2MB.
          </span>
        )}
      </div>
    </div>
  );
}
