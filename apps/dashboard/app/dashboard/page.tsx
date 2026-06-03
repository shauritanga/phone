"use client";

import Link from "next/link";
import { CreditCard, FileClock, Lock, TrendingUp, Users, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { ProtectedPage } from "../../components/layout/protected-page";
import { PageHeader } from "../../components/layout/page-header";
import { StatusBadge } from "../../components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Skeleton } from "../../components/ui/skeleton";
import { Table, TBody, TD, TH, THead, TR } from "../../components/ui/table";
import { api } from "../../lib/api";
import type { Device, InstallmentSchedule, Summary } from "../../lib/types";
import { formatDate, formatMoney } from "../../lib/utils";

const cards = [
  { key: "totalCustomers", label: "Total customers", icon: Users },
  { key: "activeInstallmentPlans", label: "Active plans", icon: TrendingUp },
  { key: "overdueCustomers", label: "Overdue customers", icon: FileClock },
  { key: "lockedDevices", label: "Locked devices", icon: Lock },
  { key: "totalPaidThisMonth", label: "Paid this month", icon: CreditCard, money: true },
  { key: "outstandingBalance", label: "Outstanding balance", icon: Wallet, money: true }
] satisfies Array<{ key: keyof Summary; label: string; icon: typeof Users; money?: boolean }>;

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [overdue, setOverdue] = useState<InstallmentSchedule[]>([]);
  const [locked, setLocked] = useState<Device[]>([]);

  useEffect(() => {
    Promise.all([api.summary(), api.overdue(), api.lockedDevices()]).then(([summaryData, overdueData, lockedData]) => {
      setSummary(summaryData);
      setOverdue(overdueData.items);
      setLocked(lockedData.items);
    });
  }, []);

  return (
    <ProtectedPage>
      <PageHeader title="Dashboard overview" description="A concise view of portfolio health, overdue exposure, and device lock operations." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((item) => {
          const Icon = item.icon;
          const value = summary ? summary[item.key] : null;
          return (
            <Card key={item.key}>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <div className="mt-2 text-2xl font-semibold text-slate-950">
                    {summary ? (item.money ? formatMoney(value as string) : value) : <Skeleton className="h-8 w-24" />}
                  </div>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Overdue schedules</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <THead>
                <TR><TH>Customer</TH><TH>Due date</TH><TH>Balance</TH><TH>Status</TH></TR>
              </THead>
              <TBody>
                {overdue.slice(0, 6).map((row) => (
                  <TR key={row.id}>
                    <TD>{row.plan?.customer?.fullName ?? "Customer"}</TD>
                    <TD>{formatDate(row.dueDate)}</TD>
                    <TD>{formatMoney(Number(row.amountDue) - Number(row.amountPaid))}</TD>
                    <TD><StatusBadge value={row.status} /></TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Locked devices</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <THead>
                <TR><TH>Device</TH><TH>Customer</TH><TH>Last seen</TH><TH>Status</TH></TR>
              </THead>
              <TBody>
                {locked.slice(0, 6).map((device) => (
                  <TR key={device.id}>
                    <TD><Link href={`/devices/${device.id}`} className="font-medium text-slate-950 hover:underline">{device.brand} {device.model}</Link></TD>
                    <TD>{device.customer?.fullName ?? "Unassigned"}</TD>
                    <TD>{formatDate(device.lastSeenAt)}</TD>
                    <TD><StatusBadge value={device.lockStatus} /></TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </ProtectedPage>
  );
}
