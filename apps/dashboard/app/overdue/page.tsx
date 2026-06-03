"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/page-header";
import { ProtectedPage } from "../../components/layout/protected-page";
import { SearchBox } from "../../components/search-box";
import { StatusBadge } from "../../components/status-badge";
import { Card, CardContent } from "../../components/ui/card";
import { Pagination } from "../../components/ui/pagination";
import { Table, TBody, TD, TH, THead, TR } from "../../components/ui/table";
import { api } from "../../lib/api";
import type { InstallmentSchedule, Paginated } from "../../lib/types";
import { formatDate, formatMoney } from "../../lib/utils";

export default function OverduePage() {
  const [data, setData] = useState<Paginated<InstallmentSchedule> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  useEffect(() => { api.overdue(page, search).then(setData); }, [page, search]);
  return (
    <ProtectedPage>
      <PageHeader title="Overdue customers" description="Unpaid schedule items past their due date, with direct links to customer and device records." />
      <Card><CardContent className="space-y-4 p-4">
        <SearchBox value={search} onChange={(value) => { setPage(1); setSearch(value); }} placeholder="Search overdue records" />
        <div className="overflow-hidden rounded-md border border-slate-200">
          <Table><THead><TR><TH>Customer</TH><TH>Device</TH><TH>Due date</TH><TH>Balance</TH><TH>Status</TH></TR></THead><TBody>
            {data?.items.map((row) => <TR key={row.id}><TD><Link href={`/customers/${row.plan?.customer?.id}`} className="font-medium hover:underline">{row.plan?.customer?.fullName}</Link></TD><TD>{row.plan?.device?.brand} {row.plan?.device?.model}</TD><TD>{formatDate(row.dueDate)}</TD><TD>{formatMoney(Number(row.amountDue) - Number(row.amountPaid))}</TD><TD><StatusBadge value={row.status} /></TD></TR>)}
          </TBody></Table>
          {data && <Pagination page={data.meta.page} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
        </div>
      </CardContent></Card>
    </ProtectedPage>
  );
}
