"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/page-header";
import { ProtectedPage } from "../../components/layout/protected-page";
import { SearchBox } from "../../components/search-box";
import { Card, CardContent } from "../../components/ui/card";
import { Pagination } from "../../components/ui/pagination";
import { Table, TBody, TD, TH, THead, TR } from "../../components/ui/table";
import { api } from "../../lib/api";
import type { AuditLog, Paginated } from "../../lib/types";
import { formatDateTime } from "../../lib/utils";

export default function AuditLogsPage() {
  const [data, setData] = useState<Paginated<AuditLog> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  useEffect(() => { api.auditLogs(page, search).then(setData); }, [page, search]);
  return (
    <ProtectedPage>
      <PageHeader title="Audit logs" description="Sensitive customer, payment, and device lock actions recorded by the backend." />
      <Card><CardContent className="space-y-4 p-4">
        <SearchBox value={search} onChange={(value) => { setPage(1); setSearch(value); }} placeholder="Search action, entity, id" />
        <div className="overflow-hidden rounded-md border border-slate-200">
          <Table><THead><TR><TH>Action</TH><TH>Entity</TH><TH>Actor</TH><TH>IP address</TH><TH>Created</TH></TR></THead><TBody>
            {data?.items.map((log) => <TR key={log.id}><TD className="font-medium text-slate-950">{log.action}</TD><TD>{log.entityType}<div className="text-xs text-slate-500">{log.entityId}</div></TD><TD>{log.actorId ?? "System"}</TD><TD>{log.ipAddress ?? "Not recorded"}</TD><TD>{formatDateTime(log.createdAt)}</TD></TR>)}
          </TBody></Table>
          {data && <Pagination page={data.meta.page} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
        </div>
      </CardContent></Card>
    </ProtectedPage>
  );
}
