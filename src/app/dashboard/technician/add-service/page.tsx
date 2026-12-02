"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";
import { serviceCategories, serviceModes } from "@/lib/services";

export default function TechnicianAddServicePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    basePrice: "",
    estimatedDuration: "",
    serviceMode: "Home Visit" as "Home Visit" | "Shop Drop-off",
    serviceArea: "",
    image: "",
  });

  const [busy, setBusy] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);

    try {
      const serviceData = {
        ...formData,
        basePrice: Number(formData.basePrice),
      };

      const response = await fetch("/api/technician/services", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(serviceData),
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create service");
      }

      const data = await response.json();
      toast.success("Service submitted successfully! Pending approval.");
      router.replace("/dashboard/technician/my-services");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create service");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Card className="p-6">
        <CardHeader>
          <CardTitle>Add New Service</CardTitle>
          <CardDescription>Submit a new repair service for approval</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Service Title</Label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., iPhone Screen Replacement"
                  required
                />
              </div>

              <div>
                <Label>Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, category: value as string }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Base Price (BDT)</Label>
                <Input
                  type="number"
                  name="basePrice"
                  value={formData.basePrice}
                  onChange={handleChange}
                  placeholder="e.g., 2500"
                  required
                />
              </div>

              <div>
                <Label>Estimated Duration</Label>
                <Input
                  name="estimatedDuration"
                  value={formData.estimatedDuration}
                  onChange={handleChange}
                  placeholder="e.g., 1 hour"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Service Mode</Label>
                <Select
                  value={formData.serviceMode}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, serviceMode: value as "Home Visit" | "Shop Drop-off" }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select service mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Home Visit">Home Visit</SelectItem>
                    <SelectItem value="Shop Drop-off">Shop Drop-off</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Service Area</Label>
                <Input
                  name="serviceArea"
                  value={formData.serviceArea}
                  onChange={handleChange}
                  placeholder="e.g., Dhaka, Chittagong"
                />
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the service in detail..."
                rows={3}
                required
              />
            </div>

            <div>
              <Label>Service Image</Label>
              <ImageUpload
                onImageSelected={(url) => setFormData((prev) => ({ ...prev, image: url }))}
                disabled={busy}
              />
            </div>

            <Button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white shadow-lg shadow-blue-500/20"
            >
              {busy ? "Submitting..." : "Submit Service"}
              <svg
                className="size-4 inline-block align-middle"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                fill="none"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}