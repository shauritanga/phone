"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { deviceSchema } from "../../lib/schemas";
import type { Customer } from "../../lib/types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";

type Values = z.infer<typeof deviceSchema>;

export function DeviceForm({ customers, onSubmit }: { customers: Customer[]; onSubmit: (values: Values) => Promise<void> }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<Values>({ resolver: zodResolver(deviceSchema) });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Customer</Label>
        <Select {...register("customerId")}>
          <option value="">Select customer</option>
          {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.fullName}</option>)}
        </Select>
        {errors.customerId && <p className="text-xs text-red-600">{errors.customerId.message}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>IMEI</Label><Input {...register("imei")} /></div>
        <div className="space-y-2"><Label>Serial number</Label><Input {...register("serialNumber")} /></div>
        <div className="space-y-2"><Label>Brand</Label><Input {...register("brand")} /></div>
        <div className="space-y-2"><Label>Model</Label><Input {...register("model")} /></div>
      </div>
      <Button disabled={isSubmitting}>{isSubmitting ? "Registering..." : "Create device record"}</Button>
    </form>
  );
}
