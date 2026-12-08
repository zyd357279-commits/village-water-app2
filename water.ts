export type UserRole = 'ADMIN' | 'ACCOUNTANT' | 'COLLECTOR' | 'SUBSCRIBER';

export type SyncStatus = 'SYNCED' | 'PENDING' | 'FAILED';

export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID';

export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'POS_CARD';

export interface PricingSettings {
  appName: string;
  unitPrice: number;
  monthlySubscription: number;
  currencyLabel: string;
  complaintsPhone: string;
  externalDbUrl: string;
  accountingApiUrl: string;
  updatedAt: string;
}

export interface UpdateAppSettingsRequest {
  appName: string;
  unitPrice: number;
  monthlySubscription: number;
  complaintsPhone: string;
  externalDbUrl: string;
  accountingApiUrl: string;
}

export interface AccountingSyncPayload {
  exportedAt: string;
  apiEndpoint: string;
  invoices: Invoice[];
  receipts: PaymentReceipt[];
}

export interface AccountingSyncResult {
  syncedInvoicesCount: number;
  syncedReceiptsCount: number;
  failedCount: number;
  usedDemoFallback: boolean;
  payloadJson: string;
  message: string;
}

export interface StaffUser {
  id: string;
  username: string;
  fullName: string;
  role: Exclude<UserRole, 'SUBSCRIBER'>;
  jobTitle: string;
  isActive: boolean;
}

export interface UpsertStaffRequest {
  username: string;
  password?: string;
  fullName: string;
  role: Exclude<UserRole, 'SUBSCRIBER'>;
  jobTitle: string;
  isActive: boolean;
}

export interface Subscriber {
  id: string;
  name: string;
  phone: string;
  meterNumber: string;
  neighborhood: string;
  previousReading: number;
  lastReadDate: string;
  isActive: boolean;
}

export interface UpdateSubscriberRequest {
  name: string;
  phone: string;
  meterNumber: string;
  neighborhood: string;
  previousReading: number;
  isActive: boolean;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  subscriberId: string;
  subscriberName: string;
  meterNumber: string;
  billingMonth: string;
  previousReading: number;
  currentReading: number;
  consumedUnits: number;
  unitPriceSnapshot: number;
  monthlySubscriptionSnapshot: number;
  totalAmount: number;
  paidAmount: number;
  status: InvoiceStatus;
  issuedAt: string;
  issuedByName: string;
  referenceId: string;
  syncStatus: SyncStatus;
}

export interface PaymentReceipt {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  subscriberId: string;
  subscriberName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  collectedByName: string;
  collectedAt: string;
  notes?: string;
  referenceId: string;
  syncStatus: SyncStatus;
}

export interface ProjectRegulationItem {
  id: string;
  order: number;
  title: string;
  description: string;
}

export interface PumpScheduleItem {
  id: string;
  sector: string;
  days: string;
  hours: string;
  notes?: string;
}

export type AuthSession =
  | {
      role: 'ADMIN' | 'ACCOUNTANT' | 'COLLECTOR';
      staff: StaffUser;
    }
  | {
      role: 'SUBSCRIBER';
      subscriber: Subscriber;
    };

export interface NewMeterReadingRequest {
  subscriberId: string;
  newReading: number;
  billingMonth: string;
  collectorName: string;
}

export interface CreateReceiptRequest {
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  collectedByName: string;
  notes?: string;
}

export interface AddSubscriberRequest {
  name: string;
  phone: string;
  meterNumber: string;
  neighborhood: string;
  initialReading: number;
}
