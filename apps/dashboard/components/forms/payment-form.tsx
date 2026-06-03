"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { paymentSchema } from "../../lib/schemas";
import type { Customer, InstallmentPlan } from "../../lib/types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";

type Values = z.infer<typeof paymentSchema>;

export function PaymentForm({ customers, plans, onSubmit }: { customers: Customer[]; plans: InstallmentPlan[]; onSubmit: (values: Values) => Promise<void> }) {
  const { register, handleSubmit, watch, formState: { isSubmitting, errors } } = useForm<Values>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { paidAt: new Date().toISOString().slice(0, 10), paymentMethod: "Cash" }
  });
  const planId = watch("planId");
  const selectedPlan = plans.find((plan) => plan.id === planId);
  const schedules = selectedPlan?.schedules ?? [];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Customer</Label>
          <Select {...register("customerId")}><option value="">Select customer</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.fullName}</option>)}</Select>
          {errors.customerId && <p className="text-xs text-red-600">{errors.customerId.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Plan</Label>
          <Select {...register("planId")}><option value="">Select plan</option>{plans.map((p) => <option key={p.id} value={p.id}>{p.customer?.fullName ?? "Customer"} · {p.device?.brand} {p.device?.model}</option>)}</Select>
          {errors.planId && <p className="text-xs text-red-600">{errors.planId.message}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <Label>Schedule item</Label>
        <Select {...register("scheduleId")}><option value="">Apply automatically to oldest unpaid schedules</option>{schedules.map((s) => <option key={s.id} value={s.id}>{new Date(s.dueDate).toLocaleDateString()} · {s.status}</option>)}</Select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>Amount</Label><Input type="number" step="0.01" {...register("amount")} /></div>
        <div className="space-y-2"><Label>Payment method</Label><Input {...register("paymentMethod")} /></div>
        <div className="space-y-2"><Label>Reference number</Label><Input {...register("referenceNumber")} /></div>
        <div className="space-y-2"><Label>Paid at</Label><Input type="date" {...register("paidAt")} /></div>
      </div>
      <Button disabled={isSubmitting}>{isSubmitting ? "Recording..." : "Record payment"}</Button>
    </form>
  );
}
