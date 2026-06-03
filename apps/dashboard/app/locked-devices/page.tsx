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
import type { Device, Paginated } from "../../lib/types";
import { formatDateTime } from "../../lib/utils";

export default function LockedDevicesPage() {
  const [data, setData] = useState<Paginated<Device> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  useEffect(() => { api.lockedDevices(page, search).then(setData); }, [page, search]);
  return (
    <ProtectedPage>
      <PageHeader title="Locked devices" description="Devices currently restricted by transparent, consent-based lock commands." />
      <Card><CardContent className="space-y-4 p-4">
        <SearchBox value={search} onChange={(value) => { setPage(1); setSearch(value); }} placeholder="Search locked devices" />
        <div className="overflow-hidden rounded-md border border-slate-200">
          <Table><THead><TR><TH>Device</TH><TH>Customer</TH><TH>Enrollment</TH><TH>Last seen</TH><TH>Action</TH></TR></THead><TBody>
            {data?.items.map((device) => <TR key={device.id}><TD><Link href={`/devices/${device.id}`} className="font-medium hover:underline">{device.brand} {device.model}</Link><div className="text-xs text-slate-500">{device.imei}</div></TD><TD>{device.customer?.fullName}</TD><TD><StatusBadge value={device.enrollmentStatus} /></TD><TD>{formatDateTime(device.lastSeenAt)}</TD><TD><Link href={`/devices/${device.id}`} className="text-sm font-medium text-slate-950 hover:underline">Review</Link></TD></TR>)}
          </TBody></Table>
          {data && <Pagination page={data.meta.page} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
        </div>
      </CardContent></Card>
    </ProtectedPage>
  );
}
