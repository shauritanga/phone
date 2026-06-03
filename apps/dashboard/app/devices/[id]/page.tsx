"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Unlock } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "../../../components/layout/page-header";
import { ProtectedPage } from "../../../components/layout/protected-page";
import { StatusBadge } from "../../../components/status-badge";
import { Alert } from "../../../components/ui/alert";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Dialog } from "../../../components/ui/dialog";
import { Label } from "../../../components/ui/label";
import { Table, TBody, TD, TH, THead, TR } from "../../../components/ui/table";
import { Textarea } from "../../../components/ui/textarea";
import { api } from "../../../lib/api";
import { reasonSchema } from "../../../lib/schemas";
import type { Device, DeviceStatus, LockCommand } from "../../../lib/types";
import { formatDate, formatDateTime, formatMoney } from "../../../lib/utils";

type ReasonValues = z.infer<typeof reasonSchema>;

export default function DeviceDetailPage() {
  const params = useParams<{ id: string }>();
  const [device, setDevice] = useState<Device | null>(null);
  const [status, setStatus] = useState<DeviceStatus | null>(null);
  const [commands, setCommands] = useState<LockCommand[]>([]);
  const [dialog, setDialog] = useState<"LOCK" | "UNLOCK" | null>(null);
  const [message, setMessage] = useState("");
  const { register, handleSubmit, reset, formState: { isSubmitting, errors } } = useForm<ReasonValues>({ resolver: zodResolver(reasonSchema) });

  function load() {
    if (!params.id) return;
    Promise.all([api.device(params.id), api.deviceStatus(params.id), api.deviceCommands(params.id)]).then(([deviceData, statusData, commandData]) => {
      setDevice(deviceData);
      setStatus(statusData);
      setCommands(commandData);
    });
  }

  useEffect(load, [params.id]);

  async function submitReason(values: ReasonValues) {
    if (!params.id || !dialog) return;
    if (dialog === "LOCK") await api.lockDevice(params.id, values.reason);
    if (dialog === "UNLOCK") await api.unlockDevice(params.id, values.reason);
    setMessage(`${dialog === "LOCK" ? "Lock" : "Unlock"} command created.`);
    setDialog(null);
    reset();
    load();
  }

  return (
    <ProtectedPage>
      <PageHeader
        title={device ? `${device.brand} ${device.model}` : "Device"}
        description="Device ownership, payment status, lock state, and command history."
        action={
          <div className="flex gap-2">
            <Button variant="danger" onClick={() => setDialog("LOCK")} disabled={device?.lockStatus === "LOCKED"}><Lock className="h-4 w-4" /> Lock</Button>
            <Button variant="secondary" onClick={() => setDialog("UNLOCK")} disabled={device?.lockStatus === "UNLOCKED"}><Unlock className="h-4 w-4" /> Unlock</Button>
          </div>
        }
      />
      {message && <Alert tone="green" className="mb-6">{message}</Alert>}
      {device && status && (
        <div className="grid gap-6">
          <div className="grid gap-4 lg:grid-cols-4">
            <Card><CardContent><p className="text-sm text-slate-500">Lock status</p><div className="mt-2"><StatusBadge value={status.lockStatus} /></div></CardContent></Card>
            <Card><CardContent><p className="text-sm text-slate-500">Customer status</p><div className="mt-2"><StatusBadge value={status.customerStatus} /></div></CardContent></Card>
            <Card><CardContent><p className="text-sm text-slate-500">Overdue amount</p><p className="mt-2 text-lg font-semibold">{formatMoney(status.overdueAmount)}</p></CardContent></Card>
            <Card><CardContent><p className="text-sm text-slate-500">Last seen</p><p className="mt-2 text-sm font-medium">{formatDateTime(device.lastSeenAt)}</p></CardContent></Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card><CardHeader><CardTitle>Customer info</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div className="flex justify-between"><span className="text-slate-500">Name</span><span>{device.customer?.fullName}</span></div><div className="flex justify-between"><span className="text-slate-500">Phone</span><span>{device.customer?.phoneNumber}</span></div><div className="flex justify-between"><span className="text-slate-500">Consent</span><StatusBadge value={device.customer?.hasDeviceLockConsent ? "ACTIVE" : "PENDING"} /></div></CardContent></Card>
            <Card><CardHeader><CardTitle>Device info</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div className="flex justify-between"><span className="text-slate-500">IMEI</span><span>{device.imei}</span></div><div className="flex justify-between"><span className="text-slate-500">Serial</span><span>{device.serialNumber}</span></div><div className="flex justify-between"><span className="text-slate-500">Enrollment</span><StatusBadge value={device.enrollmentStatus} /></div></CardContent></Card>
          </div>
          <Card>
            <CardHeader><CardTitle>Payment schedule</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table><THead><TR><TH>Due date</TH><TH>Due</TH><TH>Paid</TH><TH>Status</TH></TR></THead><TBody>
                {device.installmentPlans?.flatMap((plan) => plan.schedules ?? []).map((schedule) => <TR key={schedule.id}><TD>{formatDate(schedule.dueDate)}</TD><TD>{formatMoney(schedule.amountDue)}</TD><TD>{formatMoney(schedule.amountPaid)}</TD><TD><StatusBadge value={schedule.status} /></TD></TR>)}
              </TBody></Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Command history</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table><THead><TR><TH>Command</TH><TH>Reason</TH><TH>Status</TH><TH>Created</TH></TR></THead><TBody>
                {commands.map((command) => <TR key={command.id}><TD><StatusBadge value={command.command} /></TD><TD>{command.reason}</TD><TD><StatusBadge value={command.status} /></TD><TD>{formatDateTime(command.createdAt)}</TD></TR>)}
              </TBody></Table>
            </CardContent>
          </Card>
        </div>
      )}
      <Dialog open={dialog !== null} title={`${dialog === "LOCK" ? "Lock" : "Unlock"} device`} onClose={() => setDialog(null)}>
        <form onSubmit={handleSubmit(submitReason)} className="space-y-4">
          <Alert tone={dialog === "LOCK" ? "amber" : "slate"}>
            {dialog === "LOCK" ? "Locking requires customer consent, active enrollment, and overdue installments. The backend will enforce these rules." : "Unlock commands are audited and should be used when payment or business review permits access."}
          </Alert>
          <div className="space-y-2">
            <Label>Reason</Label>
            <Textarea {...register("reason")} />
            {errors.reason && <p className="text-xs text-red-600">{errors.reason.message}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button variant={dialog === "LOCK" ? "danger" : "primary"} disabled={isSubmitting}>{isSubmitting ? "Submitting..." : "Confirm"}</Button>
          </div>
        </form>
      </Dialog>
    </ProtectedPage>
  );
}
