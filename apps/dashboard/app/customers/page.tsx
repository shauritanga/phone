"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { CustomerForm } from "../../components/forms/customer-form";
import { PageHeader } from "../../components/layout/page-header";
import { ProtectedPage } from "../../components/layout/protected-page";
import { SearchBox } from "../../components/search-box";
import { StatusBadge } from "../../components/status-badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Dialog } from "../../components/ui/dialog";
import { Pagination } from "../../components/ui/pagination";
import { Table, TBody, TD, TH, THead, TR } from "../../components/ui/table";
import { api } from "../../lib/api";
import type { Customer, Paginated } from "../../lib/types";
import { formatDate } from "../../lib/utils";

export default function CustomersPage() {
  const [data, setData] = useState<Paginated<Customer> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  function load() {
    api.customers(page, search).then(setData);
  }

  useEffect(load, [page, search]);

  return (
    <ProtectedPage>
      <PageHeader
        title="Customers"
        description="Manage customer records, consent status, installment activity, and related devices."
        action={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New customer</Button>}
      />
      <Card>
        <CardContent className="space-y-4 p-4">
          <SearchBox value={search} onChange={(value) => { setPage(1); setSearch(value); }} placeholder="Search customers" />
          <div className="overflow-hidden rounded-md border border-slate-200">
            <Table>
              <THead><TR><TH>Name</TH><TH>Phone</TH><TH>Status</TH><TH>Consent</TH><TH>Created</TH></TR></THead>
              <TBody>
                {data?.items.map((customer) => (
                  <TR key={customer.id}>
                    <TD><Link href={`/customers/${customer.id}`} className="font-medium text-slate-950 hover:underline">{customer.fullName}</Link></TD>
                    <TD>{customer.phoneNumber}</TD>
                    <TD><StatusBadge value={customer.status} /></TD>
                    <TD><StatusBadge value={customer.hasDeviceLockConsent ? "ACTIVE" : "PENDING"} /></TD>
                    <TD>{formatDate(customer.createdAt)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            {data && <Pagination page={data.meta.page} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
          </div>
        </CardContent>
      </Card>
      <Dialog open={open} title="New customer" onClose={() => setOpen(false)}>
        <CustomerForm
          onCancel={() => setOpen(false)}
          onSubmit={async (values) => {
            await api.createCustomer({ ...values, email: values.email || undefined });
            setOpen(false);
            load();
          }}
        />
      </Dialog>
    </ProtectedPage>
  );
}
