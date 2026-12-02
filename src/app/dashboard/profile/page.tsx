"use client";

import { useEffect, useState } from "react";

import { authClient, type AuthSessionUser } from "@/lib/auth-client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/components/profile-form";
import { Button } from "@/components/ui/button";

function getInitials(name?: string | null) {
  return (
    (name || "U")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

export default function CustomerProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState<AuthSessionUser | null>(null);

  // Load profile data
  useEffect(() => {
    let cancelled = false;

    authClient.getSession().then((session) => {
      if (cancelled) return;
      setUser((session.data?.user as AuthSessionUser | undefined) ?? null);
    });

    return () => {
      cancelled = true;
    };
  }, []);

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
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt="Profile"
                      className="size-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="size-16 rounded-full bg-muted flex items-center justify-center text-sm text-muted-foreground">
                      {getInitials(user?.name)}
                    </div>
                  )}
                </div>

                <p className="text-sm text-muted-foreground">
                  {user?.name || user?.email || "—"}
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
