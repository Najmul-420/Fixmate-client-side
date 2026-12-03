"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import { fetchWithJwt } from "@/lib/fetch-with-jwt";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

type Profile = {
  id?: string;
  name: string;
  email?: string;
  phone: string;
  area: string;
  bio: string;
  image: string | null;
};

export function ProfileForm() {
  const [profile, setProfile] = useState<Profile>({
    name: "",
    phone: "",
    area: "",
    bio: "",
    image: null,
  });
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const response = await fetchWithJwt("/api/users/profile", {
          cache: "no-store",
        });
        const payload = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            payload?.error || payload?.message || "Could not load your profile.",
          );
        }

        if (cancelled) return;
        const data = payload?.data ?? {};
        setProfile({
          id: data.id,
          name: data.name ?? "",
          email: data.email ?? "",
          phone: data.phone ?? "",
          area: data.area ?? "",
          bio: data.bio ?? "",
          image: data.image ?? null,
        });
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load your profile.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const update = (key: keyof Profile, value: string) =>
    setProfile((current) => ({ ...current, [key]: value }));

  const handleFile = async (file: File) => {
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 2MB or smaller.");
      return;
    }

    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetchWithJwt("/api/upload/profile-image", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || typeof payload?.secure_url !== "string") {
        throw new Error(
          payload?.error || "Image upload failed. Please try again.",
        );
      }

      setProfile((current) => ({ ...current, image: payload.secure_url }));
      toast.success("Photo uploaded. Save changes to apply it.");
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error ? uploadError.message : "Image upload failed.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetchWithJwt("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name.trim(),
          phone: profile.phone.trim(),
          area: profile.area.trim(),
          bio: profile.bio.trim(),
          image: profile.image,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          payload?.error || payload?.message || "Profile update failed.",
        );
      }

      toast.success("Profile updated successfully!");
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Profile update failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-6">
      <CardHeader>
        <CardTitle>Update Profile</CardTitle>
        <CardDescription>
          Manage your name, contact details, service area, bio, and photo.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading profile…</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="Your full name"
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={profile.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  placeholder="e.g. +880 194 824 8347"
                  maxLength={30}
                  autoComplete="tel"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="area">Area</Label>
                <Input
                  id="area"
                  value={profile.area}
                  onChange={(event) => update("area", event.target.value)}
                  placeholder="e.g. Dhaka, Gaibandha"
                  maxLength={120}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={profile.bio}
                  onChange={(event) => update("bio", event.target.value)}
                  placeholder="Tell customers about your experience and expertise."
                  maxLength={500}
                  rows={4}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Profile photo</Label>

              <div className="flex items-center gap-4">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt="Profile preview"
                    className="size-16 rounded-full border border-border object-cover"
                  />
                ) : (
                  <div className="flex size-16 items-center justify-center rounded-full border border-dashed border-border bg-muted text-sm text-muted-foreground">
                    {profile.name?.trim()?.[0]?.toUpperCase() || "U"}
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={busy}
                >
                  {profile.image ? "Change photo" : "Upload photo"}
                </Button>

                {profile.image ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => update("image", "")}
                    disabled={busy}
                  >
                    Remove
                  </Button>
                ) : null}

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
                Uploaded through ImgBB. JPG, PNG, WEBP or GIF. Max 2MB.
              </p>
            </div>

            {error ? (
              <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-600 dark:text-red-300">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white shadow-lg shadow-blue-500/20 sm:w-auto"
            >
              {busy ? "Saving..." : "Save changes"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
