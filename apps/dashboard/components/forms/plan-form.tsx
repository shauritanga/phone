"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { planSchema } from "../../lib/schemas";
import type { Customer, Device } from "../../lib/types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";

type Values = z.infer<typeof planSchema>;

export function PlanForm({ customers, devices, onSubmit }: { customers: Customer[]; devices: Device[]; onSubmit: (values: Values) => Promise<void> }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(planSchema) });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Customer</Label>
          <Select {...register("customerId")}><option value="">Select customer</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.fullName}</option>)}</Select>
          {errors.customerId && <p className="text-xs text-red-600">{errors.customerId.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Device</Label>
          <Select {...register("deviceId")}><option value="">Select device</option>{devices.map((d) => <option key={d.id} value={d.id}>{d.brand} {d.model} · {d.imei}</option>)}</Select>
          {errors.deviceId && <p className="text-xs text-red-600">{errors.deviceId.message}</p>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>Total amount</Label><Input type="number" step="0.01" {...register("totalAmount")} /></div>
        <div className="space-y-2"><Label>Deposit</Label><Input type="number" step="0.01" {...register("depositAmount")} /></div>
        <div className="space-y-2"><Label>Monthly amount</Label><Input type="number" step="0.01" {...register("monthlyAmount")} /></div>
        <div className="space-y-2"><Label>Duration months</Label><Input type="number" {...register("durationMonths")} /></div>
        <div className="space-y-2"><Label>Start date</Label><Input type="date" {...register("startDate")} /></div>
        <div className="space-y-2"><Label>End date</Label><Input type="date" {...register("endDate")} /></div>
      </div>
      <Button disabled={isSubmitting}>{isSubmitting ? "Creating..." : "Create installment plan"}</Button>
    </form>
  );
}
