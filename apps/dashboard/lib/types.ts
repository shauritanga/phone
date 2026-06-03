export type Role = "ADMIN" | "STAFF";
export type CustomerStatus = "ACTIVE" | "OVERDUE" | "COMPLETED" | "DEFAULTED";
export type EnrollmentStatus = "PENDING" | "ENROLLED" | "REMOVED";
export type LockStatus = "UNLOCKED" | "LOCKED";
export type PlanStatus = "ACTIVE" | "COMPLETED" | "CANCELLED" | "DEFAULTED";
export type ScheduleStatus = "PENDING" | "PARTIAL" | "PAID" | "OVERDUE";
export type CommandType = "LOCK" | "UNLOCK";
export type CommandStatus = "PENDING" | "SENT" | "ACKNOWLEDGED" | "FAILED";

export type Paginated<T> = {
  items: T[];
  meta: { page: number; limit: number; total: number };
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
};

export type Customer = {
  id: string;
  fullName: string;
  phoneNumber: string;
  email?: string | null;
  nationalId?: string | null;
  address?: string | null;
  status: CustomerStatus;
  hasDeviceLockConsent?: boolean;
  consentSignedAt?: string | null;
  consentReference?: string | null;
  devices?: Device[];
  installmentPlans?: InstallmentPlan[];
  createdAt: string;
  updatedAt: string;
};

export type Device = {
  id: string;
  customerId: string;
  imei: string;
  serialNumber: string;
  brand: string;
  model: string;
  deviceToken?: string | null;
  fcmToken?: string | null;
  enrollmentStatus: EnrollmentStatus;
  lockStatus: LockStatus;
  lastSeenAt?: string | null;
  customer?: Customer;
  installmentPlans?: InstallmentPlan[];
  lockCommands?: LockCommand[];
  createdAt: string;
  updatedAt: string;
};

export type InstallmentPlan = {
  id: string;
  customerId: string;
  deviceId: string;
  totalAmount: string;
  depositAmount: string;
  monthlyAmount: string;
  durationMonths: number;
  startDate: string;
  endDate: string;
  status: PlanStatus;
  customer?: Customer;
  device?: Device;
  schedules?: InstallmentSchedule[];
  createdAt: string;
  updatedAt: string;
};

export type InstallmentSchedule = {
  id: string;
  planId: string;
  dueDate: string;
  amountDue: string;
  amountPaid: string;
  status: ScheduleStatus;
  plan?: InstallmentPlan;
  createdAt: string;
  updatedAt: string;
};

export type Payment = {
  id: string;
  customerId: string;
  planId: string;
  scheduleId?: string | null;
  amount: string;
  paymentMethod: string;
  referenceNumber: string;
  paidAt: string;
  createdBy: string;
  customer?: Customer;
  plan?: InstallmentPlan;
  createdAt: string;
};

export type LockCommand = {
  id: string;
  deviceId: string;
  command: CommandType;
  reason: string;
  status: CommandStatus;
  issuedBy: string;
  acknowledgedAt?: string | null;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: unknown;
  ipAddress?: string | null;
  createdAt: string;
};

export type Summary = {
  totalCustomers: number;
  activeInstallmentPlans: number;
  overdueCustomers: number;
  lockedDevices: number;
  totalPaidThisMonth: string;
  outstandingBalance: string;
};

export type DeviceStatus = {
  customerStatus: CustomerStatus;
  lockStatus: LockStatus;
  overdueAmount: string;
  nextDueDate: string | null;
  latestCommand: LockCommand | null;
};
