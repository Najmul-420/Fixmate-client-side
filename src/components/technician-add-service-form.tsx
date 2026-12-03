"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createService,
  serviceCategories,
  serviceModes,
} from "@/lib/services";

type ServiceMode = (typeof serviceModes)[number];

export function TechnicianAddServiceForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    category: serviceCategories[0] as string,
    description: "",
    basePrice: "",
    estimatedDuration: "",
    serviceMode: serviceModes[0] as ServiceMode,
    serviceArea: "",
    image: "",
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const price = Number(form.basePrice);

    if (!form.title.trim() || form.title.trim().length < 2) {
      setError("Service title must be at least 2 characters.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Base price must be greater than 0.");
      return;
    }
    if (!form.estimatedDuration.trim()) {
      setError("Estimated duration is required.");
      return;
    }
    if (form.description.trim().length < 10) {
      setError("Description must be at least 10 characters.");
      return;
    }
    if (!form.image) {
      setError("Upload a service image before submitting.");
      return;
    }

    setBusy(true);

    try {
      await createService({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        basePrice: price,
        estimatedDuration: form.estimatedDuration.trim(),
        serviceMode: form.serviceMode,
        serviceArea: form.serviceArea.trim(),
        image: form.image,
        shortDescription: form.description.trim().slice(0, 160),
      });

      toast.success("Service submitted for review. It stays hidden until approved.");
      router.push("/dashboard/technician/my-services");
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The service could not be created.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="border-border bg-card/80 shadow-[0_18px_40px_rgba(23,36,59,0.05)]">
      <CardHeader>
        <CardTitle>Add a new service</CardTitle>
        <CardDescription>
          New and edited listings stay hidden from customers until an admin
          approves them.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="service-title">Service title</Label>
              <Input
                id="service-title"
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="e.g. iPhone screen replacement"
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-category">Category</Label>
              <select
                id="service-category"
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                required
              >
                {serviceCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-price">Base price (USD)</Label>
              <Input
                id="service-price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.basePrice}
                onChange={(event) => update("basePrice", event.target.value)}
                placeholder="e.g. 49.99"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-duration">Estimated duration</Label>
              <Input
                id="service-duration"
                value={form.estimatedDuration}
                onChange={(event) =>
                  update("estimatedDuration", event.target.value)
                }
                placeholder="e.g. 1-2 hours"
                maxLength={80}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-mode">Service mode</Label>
              <select
                id="service-mode"
                value={form.serviceMode}
                onChange={(event) => update("serviceMode", event.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {serviceModes.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="service-area">Service area</Label>
              <Input
                id="service-area"
                value={form.serviceArea}
                onChange={(event) => update("serviceArea", event.target.value)}
                placeholder="e.g. Dhaka, Chittagong"
                maxLength={120}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="service-description">Description</Label>
              <Textarea
                id="service-description"
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
                placeholder="Describe the repair, what is included, and any notes for customers."
                rows={5}
                minLength={10}
                maxLength={3000}
                required
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label>Service image</Label>
              <ImageUpload
                onImageSelected={(url) => update("image", url)}
                disabled={busy}
              />
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-600 dark:text-red-300"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white shadow-lg shadow-blue-500/20 sm:w-auto"
          >
            {busy ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                Submit for review
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
