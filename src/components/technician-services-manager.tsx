"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock3,
  Eye,
  Pencil,
  PlusCircle,
  RefreshCw,
  Trash2,
  Wrench,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ui/image-upload";
import {
  deleteService,
  serviceCategories,
  serviceModes,
  setServiceAvailability,
  updateService,
} from "@/lib/services";
import { useRouter } from "next/navigation";

type ApprovalStatus = "pending" | "approved" | "rejected";

type ManagedService = {
  id: string;
  title: string;
  category: string;
  description: string;
  price: number;
  duration: string;
  serviceMode: string;
  serviceArea: string;
  image: string;
  approvalStatus: ApprovalStatus;
  isAvailable: boolean;
};

function normalize(raw: Record<string, unknown>): ManagedService {
  const status = String(raw.approvalStatus ?? raw.status ?? "pending");
  const approvalStatus: ApprovalStatus =
    status === "approved" || status === "rejected" ? status : "pending";

  return {
    id: String(raw.id ?? raw._id ?? ""),
    title: String(raw.title ?? "Untitled service"),
    category: String(raw.category ?? "General"),
    description: String(raw.description ?? ""),
    price: Number(raw.basePrice ?? raw.price) || 0,
    duration: String(raw.estimatedDuration ?? raw.duration ?? ""),
    serviceMode: String(raw.serviceMode ?? "Home Visit"),
    serviceArea: String(raw.serviceArea ?? ""),
    image: String(raw.image ?? ""),
    approvalStatus,
    isAvailable:
      typeof raw.isAvailable === "boolean"
        ? raw.isAvailable
        : raw.available !== false,
  };
}

function approvalClasses(status: ApprovalStatus) {
  if (status === "approved") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }
  if (status === "rejected") {
    return "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300";
  }
  return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
}

const filterOptions: { key: "all" | ApprovalStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "approved", label: "Approved" },
  { key: "pending", label: "Pending" },
  { key: "rejected", label: "Rejected" },
];

export function TechnicianServicesManager({
  initialServices,
}: {
  initialServices: Record<string, unknown>[];
}) {
  const router = useRouter();
  const [services, setServices] = useState<ManagedService[]>(() =>
    initialServices.map(normalize),
  );
  const [filter, setFilter] = useState<"all" | ApprovalStatus>("all");
  const [editing, setEditing] = useState<ManagedService | null>(null);
  const [deleting, setDeleting] = useState<ManagedService | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      filter === "all"
        ? services
        : services.filter((service) => service.approvalStatus === filter),
    [services, filter],
  );

  async function refresh() {
    try {
      const response = await fetch("/api/technician/services", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      const payload = await response.json().catch(() => null);
      if (response.ok && Array.isArray(payload?.data)) {
        setServices(payload.data.map(normalize));
      }
    } catch {
      // The existing list stays visible if a refresh fails.
    }
    router.refresh();
  }

  async function handleAvailability(service: ManagedService) {
    setPendingId(service.id);

    try {
      const next = !service.isAvailable;
      await setServiceAvailability(service.id, next);
      setServices((current) =>
        current.map((item) =>
          item.id === service.id ? { ...item, isAvailable: next } : item,
        ),
      );
      toast.success(next ? "Service is now available." : "Service is now unavailable.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update availability.",
      );
    } finally {
      setPendingId(null);
    }
  }

  async function handleDelete(service: ManagedService) {
    setPendingId(service.id);

    try {
      await deleteService(service.id);
      setServices((current) => current.filter((item) => item.id !== service.id));
      setDeleting(null);
      toast.success("Service deleted.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete the service.",
      );
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {filterOptions.map((option) => {
          const active = filter === option.key;
          const count =
            option.key === "all"
              ? services.length
              : services.filter((service) => service.approvalStatus === option.key)
                  .length;

          return (
            <button
              key={option.key}
              type="button"
              onClick={() => setFilter(option.key)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-border bg-card/80 text-muted-foreground hover:border-blue-500/40 hover:text-foreground"
              }`}
            >
              {option.label}
              <span
                className={
                  active
                    ? "ml-1.5 text-blue-100"
                    : "ml-1.5 text-muted-foreground/70"
                }
              >
                {count}
              </span>
            </button>
          );
        })}

        <div className="ml-auto flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => void refresh()}
          >
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
          <Link href="/dashboard/technician/add-service">
            <Button size="sm" className="rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white">
              <PlusCircle className="size-3.5" />
              Add service
            </Button>
          </Link>
        </div>
      </div>

      {visible.length === 0 ? (
        <Card className="border-border bg-card/80">
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Wrench className="size-5" />
            </span>
            <p className="mt-4 font-semibold text-foreground">
              {filter === "all" ? "No services yet" : `No ${filter} services`}
            </p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {filter === "all"
                ? "Add your first repair service. New listings stay hidden until an admin approves them."
                : "Switch filters to see your other listings."}
            </p>
            {filter === "all" ? (
              <Link href="/dashboard/technician/add-service" className="mt-5">
                <Button className="rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white">
                  <PlusCircle className="size-4" />
                  Add service
                </Button>
              </Link>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((service) => (
            <Card
              key={service.id}
              className="flex flex-col overflow-hidden border-border bg-card/80 shadow-[0_18px_40px_rgba(23,36,59,0.05)]"
            >
              <div className="relative h-40 w-full bg-muted">
                {service.image ? (
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <Wrench className="size-7" />
                  </div>
                )}
                <Badge
                  variant="outline"
                  className={`absolute left-3 top-3 rounded-full capitalize ${approvalClasses(service.approvalStatus)}`}
                >
                  {service.approvalStatus}
                </Badge>
                <Badge
                  variant="outline"
                  className={`absolute right-3 top-3 rounded-full ${
                    service.isAvailable
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-zinc-400/30 bg-zinc-500/10 text-zinc-600 dark:text-zinc-300"
                  }`}
                >
                  {service.isAvailable ? "Available" : "Unavailable"}
                </Badge>
              </div>

              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge className="rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-200">
                    {service.category}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {service.serviceMode}
                  </span>
                </div>
                <CardTitle className="line-clamp-1 text-lg">
                  {service.title}
                </CardTitle>
                <CardDescription className="line-clamp-2 text-sm">
                  {service.description || "No description provided."}
                </CardDescription>
              </CardHeader>

              <CardContent className="mt-auto space-y-4 pt-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Clock3 className="size-3.5 text-blue-600" />
                    {service.duration || "Flexible"}
                  </span>
                  <span className="text-lg font-semibold text-foreground">
                    ${service.price}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">
                  Area: {service.serviceArea || "Not set"}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => setEditing(service)}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    disabled={pendingId === service.id}
                    onClick={() => void handleAvailability(service)}
                  >
                    {service.isAvailable ? (
                      <XCircle className="size-3.5" />
                    ) : (
                      <CheckCircle2 className="size-3.5" />
                    )}
                    {service.isAvailable ? "Disable" : "Enable"}
                  </Button>
                  <Link
                    href={`/services/${service.id}`}
                    className="col-span-1"
                    target="_blank"
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-full rounded-full"
                    >
                      <Eye className="size-3.5" />
                      Preview
                    </Button>
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="rounded-full text-red-600 hover:bg-red-500/10 hover:text-red-700 dark:text-red-400"
                    onClick={() => setDeleting(service)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>

                {service.approvalStatus === "pending" ? (
                  <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                    Editing a listing resets its approval to pending.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <EditServiceDialog
        service={editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        onSaved={(updated) => {
          setServices((current) =>
            current.map((item) => (item.id === updated.id ? updated : item)),
          );
          setEditing(null);
          router.refresh();
        }}
      />

      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this service?</DialogTitle>
            <DialogDescription>
              This permanently removes{" "}
              <span className="font-medium text-foreground">
                {deleting?.title}
              </span>{" "}
              from your catalogue. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleting(null)}
              disabled={pendingId === deleting?.id}
            >
              Keep service
            </Button>
            <Button
              type="button"
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={pendingId === deleting?.id}
              onClick={() => deleting && void handleDelete(deleting)}
            >
              {pendingId === deleting?.id ? "Deleting..." : "Yes, delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EditServiceDialog({
  service,
  onOpenChange,
  onSaved,
}: {
  service: ManagedService | null;
  onOpenChange: (open: boolean) => void;
  onSaved: (service: ManagedService) => void;
}) {
  return (
    <Dialog open={Boolean(service)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {service ? (
          <EditServiceForm
            key={service.id}
            service={service}
            onCancel={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function EditServiceForm({
  service,
  onCancel,
  onSaved,
}: {
  service: ManagedService;
  onCancel: () => void;
  onSaved: (service: ManagedService) => void;
}) {
  const [form, setForm] = useState({
    title: service.title,
    category: service.category,
    description: service.description,
    basePrice: String(service.price),
    estimatedDuration: service.duration,
    serviceMode: service.serviceMode,
    serviceArea: service.serviceArea,
    image: service.image,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const price = Number(form.basePrice);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Price must be greater than 0.");
      setBusy(false);
      return;
    }

    try {
      const result = await updateService(service.id, {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        basePrice: price,
        estimatedDuration: form.estimatedDuration.trim(),
        serviceMode: form.serviceMode as "Home Visit" | "Shop Drop-off",
        serviceArea: form.serviceArea.trim(),
        image: form.image,
      });

      const saved = result?.data ?? result;
      const updated = normalize({
        ...service,
        ...(saved && typeof saved === "object" ? saved : {}),
        id: service.id,
        basePrice: price,
        estimatedDuration: form.estimatedDuration.trim(),
        serviceArea: form.serviceArea.trim(),
        image: form.image,
        approvalStatus: "pending",
        isAvailable: service.isAvailable,
      });

      toast.success("Service updated. Approval reset to pending.");
      onSaved(updated);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The service could not be updated.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>Edit service</DialogTitle>
        <DialogDescription>
          Saving changes resets the listing to pending until an admin approves
          it again.
        </DialogDescription>
      </DialogHeader>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit-title">Service title</Label>
          <Input
            id="edit-title"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            minLength={2}
            maxLength={100}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-category">Category</Label>
          <select
            id="edit-category"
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
          <Label htmlFor="edit-price">Base price (USD)</Label>
          <Input
            id="edit-price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.basePrice}
            onChange={(event) => update("basePrice", event.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-duration">Estimated duration</Label>
          <Input
            id="edit-duration"
            value={form.estimatedDuration}
            onChange={(event) => update("estimatedDuration", event.target.value)}
            minLength={2}
            maxLength={80}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-mode">Service mode</Label>
          <select
            id="edit-mode"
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
          <Label htmlFor="edit-area">Service area</Label>
          <Input
            id="edit-area"
            value={form.serviceArea}
            onChange={(event) => update("serviceArea", event.target.value)}
            maxLength={120}
            placeholder="e.g. Dhaka, Chittagong"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit-description">Description</Label>
          <Textarea
            id="edit-description"
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            rows={4}
            minLength={10}
            maxLength={3000}
            required
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label>Service image</Label>
          <div className="flex flex-wrap items-center gap-3">
            {form.image ? (
              <img
                src={form.image}
                alt="Service preview"
                className="h-16 w-24 rounded-md border border-border object-cover"
              />
            ) : null}
            <ImageUpload
              onImageSelected={(url) => update("image", url)}
              disabled={busy}
            />
          </div>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}

      <DialogFooter className="mt-5 gap-2 sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={busy}
          className="bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white"
        >
          {busy ? "Saving..." : "Save changes"}
        </Button>
      </DialogFooter>
    </form>
  );
}
