"use client";

import { useEffect, useState } from "react";
import { PaymentForm } from "../../../components/forms/payment-form";
import { PageHeader } from "../../../components/layout/page-header";
import { ProtectedPage } from "../../../components/layout/protected-page";
import { Alert } from "../../../components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { api } from "../../../lib/api";
import type { Customer, InstallmentPlan } from "../../../lib/types";

export default function PaymentPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [plans, setPlans] = useState<InstallmentPlan[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([api.customers(1, ""), api.plans(1, "")]).then(async ([customerData, planData]) => {
      setCustomers(customerData.items);
      const withDetails = await Promise.all(planData.items.map((plan) => api.plan(plan.id)));
      setPlans(withDetails);
    });
  }, []);

  return (
    <ProtectedPage>
      <PageHeader title="Record payment" description="Apply payments to a plan. The backend updates schedules and queues automatic unlocks when overdue balances are cleared." />
      {message && <Alert tone="green" className="mb-6">{message}</Alert>}
      <Card className="max-w-3xl">
        <CardHeader><CardTitle>Payment details</CardTitle></CardHeader>
        <CardContent>
          <PaymentForm customers={customers} plans={plans} onSubmit={async (values) => { await api.createPayment({ ...values, scheduleId: values.scheduleId || undefined }); setMessage("Payment recorded. Any eligible locked devices will be unlocked by backend command."); }} />
        </CardContent>
      </Card>
    </ProtectedPage>
  );
}
