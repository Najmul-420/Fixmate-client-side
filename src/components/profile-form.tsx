"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function ProfileForm() {
  const [name, setName] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Load current profile data
  useEffect(() => {
    let cancelled = false;

    authClient.getSession().then((session) => {
      if (cancelled) return;
      const user = session.data?.user;
      if (user?.name) setName(user.name);
      if (user?.image) setImage(user.image);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleFile = async (file: File) => {
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 2MB or smaller.");
      return;
    }

    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload/profile-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Image upload failed.");
      }

      const data = (await response.json()) as { secure_url?: unknown };
      if (typeof data.secure_url !== "string") {
        throw new Error("Image upload failed.");
      }

      setImage(data.secure_url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);

    try {
      const result = await authClient.updateUser({
        name: name.trim(),
        image,
      });

      if (result.error) {
        toast.error("Profile update failed. Please try again.");
        return;
      }

      toast.success("Profile updated successfully!");
      router.refresh();
    } catch (error) {
      toast.error("Profile update failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-6">
      <CardHeader>
        <CardTitle>Update Profile</CardTitle>
        <CardDescription>
          Update your name and profile picture.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>

            <Input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your full name"
              minLength={2}
              maxLength={80}
              autoComplete="name"
              required
            />
          </div>

          {image ? (
            <div className="space-y-2">
              <Label htmlFor="image">Profile photo</Label>

              <div className="flex items-center gap-4">
                <img
                  src={image}
                  alt="Profile preview"
                  className="size-16 rounded-full border border-border object-cover"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setImage(null)}
                  disabled={busy}
                >
                  Remove photo
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                JPG, PNG, WEBP or GIF. Max 2MB.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="image">Profile photo</Label>

              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={busy}
                >
                  Upload photo
                </Button>

                <input
                  ref={fileInputRef}
                  id="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void handleFile(file);
                    }
                    event.target.value = "";
                  }}
                  className="hidden"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                JPG, PNG, WEBP or GIF. Max 2MB.
              </p>
            </div>
          )}

          <Button
            type="submit"
            disabled={busy}
            className="mt-4 w-full rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white shadow-lg shadow-blue-500/20"
          >
            {busy ? "Updating..." : "Save changes"}
            <svg
              className="size-4 inline-block align-middle"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              fill="none"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
