"use client";

import { useEffect, useState } from "react";
import { DeviceForm } from "../../../components/forms/device-form";
import { PageHeader } from "../../../components/layout/page-header";
import { ProtectedPage } from "../../../components/layout/protected-page";
import { Alert } from "../../../components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { api } from "../../../lib/api";
import type { Customer, Device } from "../../../lib/types";

export default function RegisterDevicePage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [created, setCreated] = useState<Device | null>(null);

  useEffect(() => {
    api.customers(1, "").then((data) => setCustomers(data.items));
  }, []);

  return (
    <ProtectedPage>
      <PageHeader title="Register device" description="Create the backend record before the Android device is enrolled and handed to the customer." />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader><CardTitle>Device record</CardTitle></CardHeader>
          <CardContent>
            <DeviceForm customers={customers} onSubmit={async (values) => setCreated(await api.createDevice(values))} />
          </CardContent>
        </Card>
        <Alert tone="amber">
          Enroll only company-sold Android devices before handover using Android Enterprise Device Owner Mode. The customer must be informed and have signed consent before any lock action can be used.
        </Alert>
      </div>
      {created && (
        <Alert tone="green" className="mt-6">
          Device record created. Use device id <strong>{created.id}</strong> during Android enrollment token registration.
        </Alert>
      )}
    </ProtectedPage>
  );
}
