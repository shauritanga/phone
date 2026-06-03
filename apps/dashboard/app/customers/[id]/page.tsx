"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "../../../components/layout/page-header";
import { ProtectedPage } from "../../../components/layout/protected-page";
import { StatusBadge } from "../../../components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "../../../components/ui/table";
import { api } from "../../../lib/api";
import type { Customer, Payment } from "../../../lib/types";
import { formatDate, formatMoney } from "../../../lib/utils";

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    if (!params.id) return;
    Promise.all([api.customer(params.id), api.customerPayments(params.id)]).then(([customerData, paymentData]) => {
      setCustomer(customerData);
      setPayments(paymentData.items);
    });
  }, [params.id]);

  return (
    <ProtectedPage>
      <PageHeader title={customer?.fullName ?? "Customer"} description="Customer profile, consent status, devices, plans, schedules, and payment history." />
      {customer && (
        <div className="grid gap-6">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card><CardContent><p className="text-sm text-slate-500">Phone</p><p className="mt-2 font-medium">{customer.phoneNumber}</p></CardContent></Card>
            <Card><CardContent><p className="text-sm text-slate-500">Status</p><div className="mt-2"><StatusBadge value={customer.status} /></div></CardContent></Card>
            <Card><CardContent><p className="text-sm text-slate-500">Lock consent</p><div className="mt-2"><StatusBadge value={customer.hasDeviceLockConsent ? "ACTIVE" : "PENDING"} /></div></CardContent></Card>
          </div>
          <Card>
            <CardHeader><CardTitle>Devices</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table><THead><TR><TH>Device</TH><TH>IMEI</TH><TH>Enrollment</TH><TH>Lock</TH></TR></THead><TBody>
                {customer.devices?.map((device) => (
                  <TR key={device.id}><TD><Link href={`/devices/${device.id}`} className="font-medium hover:underline">{device.brand} {device.model}</Link></TD><TD>{device.imei}</TD><TD><StatusBadge value={device.enrollmentStatus} /></TD><TD><StatusBadge value={device.lockStatus} /></TD></TR>
                ))}
              </TBody></Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Installment plans</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table><THead><TR><TH>Plan</TH><TH>Total</TH><TH>Monthly</TH><TH>Status</TH></TR></THead><TBody>
                {customer.installmentPlans?.map((plan) => (
                  <TR key={plan.id}><TD>{formatDate(plan.startDate)} to {formatDate(plan.endDate)}</TD><TD>{formatMoney(plan.totalAmount)}</TD><TD>{formatMoney(plan.monthlyAmount)}</TD><TD><StatusBadge value={plan.status} /></TD></TR>
                ))}
              </TBody></Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Payments</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table><THead><TR><TH>Reference</TH><TH>Amount</TH><TH>Method</TH><TH>Paid at</TH></TR></THead><TBody>
                {payments.map((payment) => <TR key={payment.id}><TD>{payment.referenceNumber}</TD><TD>{formatMoney(payment.amount)}</TD><TD>{payment.paymentMethod}</TD><TD>{formatDate(payment.paidAt)}</TD></TR>)}
              </TBody></Table>
            </CardContent>
          </Card>
        </div>
      )}
    </ProtectedPage>
  );
}
