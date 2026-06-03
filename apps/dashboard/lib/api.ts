"use client";

import type {
  AuditLog,
  Customer,
  Device,
  DeviceStatus,
  InstallmentPlan,
  InstallmentSchedule,
  LockCommand,
  Paginated,
  Payment,
  Summary,
  User
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type LoginResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

type RequestOptions = RequestInit & { retry?: boolean };

export const tokenStore = {
  get accessToken() {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem("accessToken");
  },
  get refreshToken() {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem("refreshToken");
  },
  set(tokens: { accessToken: string; refreshToken: string }) {
    window.localStorage.setItem("accessToken", tokens.accessToken);
    window.localStorage.setItem("refreshToken", tokens.refreshToken);
  },
  clear() {
    window.localStorage.removeItem("accessToken");
    window.localStorage.removeItem("refreshToken");
  }
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) headers.set("Content-Type", "application/json");
  const token = tokenStore.accessToken;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store"
  });

  if (response.status === 401 && options.retry !== false && tokenStore.refreshToken) {
    const refreshed = await refresh();
    if (refreshed) return request<T>(path, { ...options, retry: false });
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(Array.isArray(error.message) ? error.message.join(", ") : error.message ?? "Request failed");
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

async function refresh() {
  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: tokenStore.refreshToken })
    });
    if (!response.ok) throw new Error("Refresh failed");
    const data = (await response.json()) as LoginResponse;
    tokenStore.set(data);
    return true;
  } catch {
    tokenStore.clear();
    window.location.href = "/login";
    return false;
  }
}

function qs(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") query.set(key, String(value));
  });
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const api = {
  login: (email: string, password: string) =>
    request<LoginResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }), retry: false }),
  me: () => request<User>("/auth/me"),
  summary: () => request<Summary>("/reports/summary"),
  overdue: (page = 1, search = "") => request<Paginated<InstallmentSchedule>>(`/reports/overdue${qs({ page, limit: 10, search })}`),
  lockedDevices: (page = 1, search = "") => request<Paginated<Device>>(`/reports/locked-devices${qs({ page, limit: 10, search })}`),
  reportPayments: (page = 1) => request<Paginated<Payment>>(`/reports/payments${qs({ page, limit: 10 })}`),
  customers: (page = 1, search = "") => request<Paginated<Customer>>(`/customers${qs({ page, limit: 10, search })}`),
  customer: (id: string) => request<Customer>(`/customers/${id}`),
  createCustomer: (body: unknown) => request<Customer>("/customers", { method: "POST", body: JSON.stringify(body) }),
  updateCustomer: (id: string, body: unknown) => request<Customer>(`/customers/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  customerPayments: (id: string, page = 1) => request<Paginated<Payment>>(`/customers/${id}/payments${qs({ page, limit: 10 })}`),
  devices: (page = 1, search = "") => request<Paginated<Device>>(`/devices${qs({ page, limit: 10, search })}`),
  device: (id: string) => request<Device>(`/devices/${id}`),
  createDevice: (body: unknown) => request<Device>("/devices", { method: "POST", body: JSON.stringify(body) }),
  deviceStatus: (id: string) => request<DeviceStatus>(`/devices/${id}/status`),
  deviceCommands: (id: string) => request<LockCommand[]>(`/devices/${id}/commands`),
  lockDevice: (id: string, reason: string) => request<LockCommand>(`/devices/${id}/lock`, { method: "POST", body: JSON.stringify({ reason }) }),
  unlockDevice: (id: string, reason: string) => request<LockCommand>(`/devices/${id}/unlock`, { method: "POST", body: JSON.stringify({ reason }) }),
  plans: (page = 1, search = "") => request<Paginated<InstallmentPlan>>(`/installment-plans${qs({ page, limit: 10, search })}`),
  plan: (id: string) => request<InstallmentPlan>(`/installment-plans/${id}`),
  createPlan: (body: unknown) => request<InstallmentPlan>("/installment-plans", { method: "POST", body: JSON.stringify(body) }),
  generateSchedule: (id: string) => request<InstallmentSchedule[]>(`/installment-plans/${id}/generate-schedule`, { method: "POST" }),
  createPayment: (body: unknown) => request<Payment>("/payments", { method: "POST", body: JSON.stringify(body) }),
  payments: (page = 1) => request<Paginated<Payment>>(`/payments${qs({ page, limit: 10 })}`),
  auditLogs: (page = 1, search = "") => request<Paginated<AuditLog>>(`/audit-logs${qs({ page, limit: 10, search })}`)
};
