"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { customerSchema } from "../../lib/schemas";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

type Values = z.infer<typeof customerSchema>;

export function CustomerForm({ onSubmit, onCancel }: { onSubmit: (values: Values) => Promise<void>; onCancel?: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<Values>({
    resolver: zodResolver(customerSchema),
    defaultValues: { hasDeviceLockConsent: false }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Full name</Label>
          <Input {...register("fullName")} />
          {errors.fullName && <p className="text-xs text-red-600">{errors.fullName.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Phone number</Label>
          <Input {...register("phoneNumber")} />
          {errors.phoneNumber && <p className="text-xs text-red-600">{errors.phoneNumber.message}</p>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" {...register("email")} />
        </div>
        <div className="space-y-2">
          <Label>National ID</Label>
          <Input {...register("nationalId")} />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Address</Label>
        <Textarea {...register("address")} />
      </div>
      <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
        <label className="flex items-start gap-3 text-sm text-slate-700">
          <Checkbox {...register("hasDeviceLockConsent")} />
          <span>Customer signed a contract that clearly discloses consent-based device locking for overdue installments.</span>
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Consent signed date</Label>
            <Input type="date" {...register("consentSignedAt")} />
          </div>
          <div className="space-y-2">
            <Label>Consent reference</Label>
            <Input {...register("consentReference")} />
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
        <Button disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save customer"}</Button>
      </div>
    </form>
  );
}
