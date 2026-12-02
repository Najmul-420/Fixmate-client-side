"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/components/profile-form";
import { Button } from "@/components/ui/button";

export default function CustomerProfilePage() {
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // Load profile data
  useEffect(() => {
    authClient.getSession().then((session) => {
      const user = session.data?.user;
      if (user?.name) {
        // Form will be loaded on submit
      }
    });
  }, []);

  const handleSave = async (values: { name: string; image?: string }) => {
    setIsEditing(false);
    try {
      const result = await authClient.updateProfile({
        name: values.name.trim(),
        image,
      });

      if (result.error) {
        toast.error("Profile update failed.");
        return;
      }

      toast.success("Profile updated successfully!");
      router.refresh();
    } catch (error) {
      toast.error("Profile update failed.");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Card className="p-6">
        <CardHeader>
          <CardTitle>Update Profile</CardTitle>
          <CardDescription>Update your name and profile picture</CardDescription>
        </CardHeader>

        <CardContent>
          {isEditing ? (
            <ProfileForm />
          ) : (
            <>
              <div className="text-center mb-4">
                <div className="w-24 h-24 rounded-3xl bg-card/50 mx-auto mb-3 flex items-center justify-center">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="size-16 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className="size-16 rounded-full bg-muted flex items-center justify-center text-sm text-muted-foreground"
                    >
                      {((authClient?.getSession()?.data?.user?.name || "U")
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0].toUpperCase())
                        .join("")) || "U"}
                    </div>
                  )}
                </div>

                <p className="text-sm text-muted-foreground">
                  {authClient?.getSession()?.data?.user?.name || "—"}
                </p>
              </div>

              <Button
                variant="outline"
                onClick={() => setIsEditing(true)}
                className="w-full justify-center"
              >
                Edit profile
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}