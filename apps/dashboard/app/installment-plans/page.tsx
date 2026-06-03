"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { PlanForm } from "../../components/forms/plan-form";
import { PageHeader } from "../../components/layout/page-header";
import { ProtectedPage } from "../../components/layout/protected-page";
import { SearchBox } from "../../components/search-box";
import { StatusBadge } from "../../components/status-badge";
import { Alert } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Dialog } from "../../components/ui/dialog";
import { Pagination } from "../../components/ui/pagination";
import { Table, TBody, TD, TH, THead, TR } from "../../components/ui/table";
import { api } from "../../lib/api";
import type { Customer, Device, InstallmentPlan, Paginated } from "../../lib/types";
import { formatDate, formatMoney } from "../../lib/utils";

export default function PlansPage() {
  const [data, setData] = useState<Paginated<InstallmentPlan> | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  function load() {
    Promise.all([api.plans(page, search), api.customers(1, ""), api.devices(1, "")]).then(([plans, customerData, deviceData]) => {
      setData(plans);
      setCustomers(customerData.items);
      setDevices(deviceData.items);
    });
  }
  useEffect(load, [page, search]);

  return (
    <ProtectedPage>
      <PageHeader title="Installment plans" description="Create plans, generate monthly schedules, and monitor payment status." action={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New plan</Button>} />
      {message && <Alert tone="green" className="mb-4">{message}</Alert>}
      <Card><CardContent className="space-y-4 p-4">
        <SearchBox value={search} onChange={(value) => { setPage(1); setSearch(value); }} placeholder="Search customer" />
        <div className="overflow-hidden rounded-md border border-slate-200">
          <Table><THead><TR><TH>Customer</TH><TH>Device</TH><TH>Total</TH><TH>Monthly</TH><TH>Status</TH><TH>Schedule</TH></TR></THead><TBody>
            {data?.items.map((plan) => <TR key={plan.id}><TD>{plan.customer?.fullName}</TD><TD>{plan.device?.brand} {plan.device?.model}</TD><TD>{formatMoney(plan.totalAmount)}</TD><TD>{formatMoney(plan.monthlyAmount)}</TD><TD><StatusBadge value={plan.status} /></TD><TD><Button variant="outline" size="sm" onClick={async () => { await api.generateSchedule(plan.id); setMessage("Schedule generated."); load(); }}>Generate</Button></TD></TR>)}
          </TBody></Table>
          {data && <Pagination page={data.meta.page} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
        </div>
      </CardContent></Card>
      <Dialog open={open} title="New installment plan" onClose={() => setOpen(false)}>
        <PlanForm customers={customers} devices={devices} onSubmit={async (values) => { await api.createPlan(values); setOpen(false); setMessage(`Plan created for ${formatDate(values.startDate)}.`); load(); }} />
      </Dialog>
    </ProtectedPage>
  );
}
