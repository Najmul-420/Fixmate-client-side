"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";

export function ProfileForm() {
  const [name, setName] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  // Load current profile data
  React.useEffect(() => {
    authClient.getSession().then((session) => {
      const user = session.data?.user;
      if (user?.name) setName(user.name);
      if (user?.image) setImage(user.image);
    });
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);

    try {
      const result = await authClient.updateProfile({
        name: name.trim(),
        image,
      });

      if (result.error) {
        toast.error(
          "Profile update failed. Please try again."
        );
        return;
      }

      toast.success("Profile updated successfully!");
      router.refresh();
    } catch (error) {
      toast.error(
        "Profile update failed. Please try again."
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
                  onClick:handleBrowse
                  disabled={busy}
                >
                  Upload photo
                </Button>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (f) => setImage(f.target?.result as string);
                      reader.readAsDataURL(file);
                    }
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
            className="w-full rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white shadow-lg shadow-blue-500/20"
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
              <path d="M5 12h3M7 7l5 5 5-5M9 7l-5 5 5 5" />
            </svg>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}