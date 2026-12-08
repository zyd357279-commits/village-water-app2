import {
  AccountingSyncPayload,
  AccountingSyncResult,
  AddSubscriberRequest,
  AuthSession,
  CreateReceiptRequest,
  Invoice,
  NewMeterReadingRequest,
  PaymentReceipt,
  PricingSettings,
  ProjectRegulationItem,
  PumpScheduleItem,
  StaffUser,
  Subscriber,
  SyncStatus,
  UpdateAppSettingsRequest,
  UpdateSubscriberRequest,
  UpsertStaffRequest,
  UserRole,
} from '../types/water';

/**
 * واجهة مستودع البيانات الموحدة (WaterRepository)
 * مصممة لفصل منطق التطبيق عن مصدر البيانات بحيث يمكن استبدال التنفيذ المحلي
 * لاحقًا بتنفيذ عبر REST API للربط مع قاعدة بيانات خارجية ونظام محاسبي.
 */
export interface WaterRepository {
  authenticateStaff(
    role: Exclude<UserRole, 'SUBSCRIBER'>,
    username: string,
    password: string
  ): Promise<AuthSession>;

  authenticateSubscriber(name: string, phone: string): Promise<AuthSession>;

  getPricingSettings(): Promise<PricingSettings>;
  updateAppSettings(settings: UpdateAppSettingsRequest): Promise<PricingSettings>;

  getStaffAccounts(): Promise<StaffUser[]>;
  addStaffAccount(request: UpsertStaffRequest): Promise<StaffUser>;
  updateStaffAccount(id: string, request: UpsertStaffRequest): Promise<StaffUser>;
  toggleStaffStatus(id: string): Promise<StaffUser>;

  getSubscribers(): Promise<Subscriber[]>;
  addSubscriber(request: AddSubscriberRequest): Promise<Subscriber>;
  updateSubscriber(id: string, request: UpdateSubscriberRequest): Promise<Subscriber>;

  getInvoices(subscriberId?: string): Promise<Invoice[]>;
  submitMeterReadingAndCreateInvoice(request: NewMeterReadingRequest): Promise<Invoice>;

  getReceipts(subscriberId?: string): Promise<PaymentReceipt[]>;
  recordPaymentReceipt(request: CreateReceiptRequest): Promise<PaymentReceipt>;

  getRegulations(): Promise<ProjectRegulationItem[]>;
  addRegulation(title: string, description: string): Promise<ProjectRegulationItem>;
  updateRegulation(id: string, title: string, description: string): Promise<ProjectRegulationItem>;
  deleteRegulation(id: string): Promise<void>;

  getPumpSchedules(): Promise<PumpScheduleItem[]>;
  addPumpSchedule(item: Omit<PumpScheduleItem, 'id'>): Promise<PumpScheduleItem>;
  updatePumpSchedule(id: string, item: Omit<PumpScheduleItem, 'id'>): Promise<PumpScheduleItem>;
  deletePumpSchedule(id: string): Promise<void>;

  syncInvoiceWithExternalApi(invoiceId: string): Promise<Invoice>;
  syncReceiptWithExternalApi(receiptId: string): Promise<PaymentReceipt>;
  syncAllPendingRecords(): Promise<{ syncedCount: number }>;
  syncPendingWithAccountingApi(customApiUrl?: string): Promise<AccountingSyncResult>;

  resetDemoData(): Promise<void>;
}

export function calculateInvoiceTotal(
  consumedUnits: number,
  unitPrice: number,
  monthlySubscription: number
): number {
  return consumedUnits * unitPrice + monthlySubscription;
}

interface StoredStaffAccount {
  user: StaffUser;
  password: string;
}

interface PersistedWaterStore {
  pricing: PricingSettings;
  staffAccounts: StoredStaffAccount[];
  subscribers: Subscriber[];
  invoices: Invoice[];
  receipts: PaymentReceipt[];
  regulations: ProjectRegulationItem[];
  pumpSchedules: PumpScheduleItem[];
}

const STORAGE_KEY = 'village_water_project_store_v2';

function createInitialStore(): PersistedWaterStore {
  const pricing: PricingSettings = {
    appName: 'مشروع مياه القرية',
    unitPrice: 500,
    monthlySubscription: 200,
    currencyLabel: 'ريال',
    complaintsPhone: '0501112233',
    externalDbUrl: 'https://db-demo.villagewater.local/api/v1',
    accountingApiUrl: 'https://accounting-demo.villagewater.local/api/v1/post-entries',
    updatedAt: '2026-12-01',
  };

  const staffAccounts: StoredStaffAccount[] = [
    {
      user: {
        id: 'staff-admin-1',
        username: 'admin',
        fullName: 'أحمد بن سعيد العمري',
        role: 'ADMIN',
        jobTitle: 'مشرف مشروع مياه القرية',
        isActive: true,
      },
      password: '123456',
    },
    {
      user: {
        id: 'staff-acc-1',
        username: 'accountant',
        fullName: 'ماجد بن فهد الزهراني',
        role: 'ACCOUNTANT',
        jobTitle: 'المحاسب المالي',
        isActive: true,
      },
      password: '123456',
    },
    {
      user: {
        id: 'staff-col-1',
        username: 'collector',
        fullName: 'ياسر بن علي الغامدي',
        role: 'COLLECTOR',
        jobTitle: 'محصّل قراءات العدادات',
        isActive: true,
      },
      password: '123456',
    },
  ];

  const subscribers: Subscriber[] = [
    {
      id: 'sub-1',
      name: 'عبدالله محمد السالم',
      phone: '0501234567',
      meterNumber: 'WM-1001',
      neighborhood: 'الحي الشمالي',
      previousReading: 142,
      lastReadDate: '2026-11-28',
      isActive: true,
    },
    {
      id: 'sub-2',
      name: 'سعد ناصر القحطاني',
      phone: '0559876543',
      meterNumber: 'WM-1002',
      neighborhood: 'حي الوادي',
      previousReading: 89,
      lastReadDate: '2026-11-28',
      isActive: true,
    },
    {
      id: 'sub-3',
      name: 'فهد إبراهيم العتيبي',
      phone: '0543217890',
      meterNumber: 'WM-1003',
      neighborhood: 'الحي الشرقي',
      previousReading: 215,
      lastReadDate: '2026-11-27',
      isActive: true,
    },
    {
      id: 'sub-4',
      name: 'خالد صالح الدوسري',
      phone: '0567788990',
      meterNumber: 'WM-1004',
      neighborhood: 'حي المسجد الكبير',
      previousReading: 64,
      lastReadDate: '2026-11-27',
      isActive: true,
    },
    {
      id: 'sub-5',
      name: 'سلطان عبدالرحمن الحربي',
      phone: '0531122334',
      meterNumber: 'WM-1005',
      neighborhood: 'الحي الشمالي',
      previousReading: 104,
      lastReadDate: '2026-10-30',
      isActive: true,
    },
  ];

  const invoices: Invoice[] = [
    {
      id: 'inv-5',
      invoiceNumber: 'INV-2026-005',
      subscriberId: 'sub-1',
      subscriberName: 'عبدالله محمد السالم',
      meterNumber: 'WM-1001',
      billingMonth: 'نوفمبر 2026',
      previousReading: 138,
      currentReading: 142,
      consumedUnits: 4,
      unitPriceSnapshot: 500,
      monthlySubscriptionSnapshot: 200,
      totalAmount: 2200,
      paidAmount: 0,
      status: 'UNPAID',
      issuedAt: '2026-11-28',
      issuedByName: 'ياسر بن علي الغامدي',
      referenceId: 'EXT-INV-9005',
      syncStatus: 'PENDING',
    },
    {
      id: 'inv-4',
      invoiceNumber: 'INV-2026-004',
      subscriberId: 'sub-4',
      subscriberName: 'خالد صالح الدوسري',
      meterNumber: 'WM-1004',
      billingMonth: 'نوفمبر 2026',
      previousReading: 61,
      currentReading: 64,
      consumedUnits: 3,
      unitPriceSnapshot: 500,
      monthlySubscriptionSnapshot: 200,
      totalAmount: 1700,
      paidAmount: 0,
      status: 'UNPAID',
      issuedAt: '2026-11-27',
      issuedByName: 'ياسر بن علي الغامدي',
      referenceId: 'EXT-INV-9004',
      syncStatus: 'FAILED',
    },
    {
      id: 'inv-2',
      invoiceNumber: 'INV-2026-002',
      subscriberId: 'sub-2',
      subscriberName: 'سعد ناصر القحطاني',
      meterNumber: 'WM-1002',
      billingMonth: 'نوفمبر 2026',
      previousReading: 82,
      currentReading: 89,
      consumedUnits: 7,
      unitPriceSnapshot: 500,
      monthlySubscriptionSnapshot: 200,
      totalAmount: 3700,
      paidAmount: 2000,
      status: 'PARTIAL',
      issuedAt: '2026-11-28',
      issuedByName: 'ياسر بن علي الغامدي',
      referenceId: 'EXT-INV-9002',
      syncStatus: 'SYNCED',
    },
    {
      id: 'inv-3',
      invoiceNumber: 'INV-2026-003',
      subscriberId: 'sub-3',
      subscriberName: 'فهد إبراهيم العتيبي',
      meterNumber: 'WM-1003',
      billingMonth: 'نوفمبر 2026',
      previousReading: 210,
      currentReading: 215,
      consumedUnits: 5,
      unitPriceSnapshot: 500,
      monthlySubscriptionSnapshot: 200,
      totalAmount: 2700,
      paidAmount: 2700,
      status: 'PAID',
      issuedAt: '2026-11-27',
      issuedByName: 'ياسر بن علي الغامدي',
      referenceId: 'EXT-INV-9003',
      syncStatus: 'SYNCED',
    },
    {
      id: 'inv-1',
      invoiceNumber: 'INV-2026-001',
      subscriberId: 'sub-1',
      subscriberName: 'عبدالله محمد السالم',
      meterNumber: 'WM-1001',
      billingMonth: 'أكتوبر 2026',
      previousReading: 130,
      currentReading: 138,
      consumedUnits: 8,
      unitPriceSnapshot: 500,
      monthlySubscriptionSnapshot: 200,
      totalAmount: 4200,
      paidAmount: 4200,
      status: 'PAID',
      issuedAt: '2026-10-29',
      issuedByName: 'ياسر بن علي الغامدي',
      referenceId: 'EXT-INV-9001',
      syncStatus: 'SYNCED',
    },
  ];

  const receipts: PaymentReceipt[] = [
    {
      id: 'rcp-2',
      receiptNumber: 'RCP-2026-002',
      invoiceId: 'inv-2',
      invoiceNumber: 'INV-2026-002',
      subscriberId: 'sub-2',
      subscriberName: 'سعد ناصر القحطاني',
      amount: 2000,
      paymentMethod: 'CASH',
      collectedByName: 'ماجد بن فهد الزهراني',
      collectedAt: '2026-11-30',
      notes: 'دفعة جزئية من قيمة فاتورة نوفمبر',
      referenceId: 'EXT-RCP-7002',
      syncStatus: 'PENDING',
    },
    {
      id: 'rcp-3',
      receiptNumber: 'RCP-2026-003',
      invoiceId: 'inv-3',
      invoiceNumber: 'INV-2026-003',
      subscriberId: 'sub-3',
      subscriberName: 'فهد إبراهيم العتيبي',
      amount: 2700,
      paymentMethod: 'POS_CARD',
      collectedByName: 'ماجد بن فهد الزهراني',
      collectedAt: '2026-11-29',
      notes: 'سداد كامل عبر نقاط البيع',
      referenceId: 'EXT-RCP-7003',
      syncStatus: 'SYNCED',
    },
    {
      id: 'rcp-1',
      receiptNumber: 'RCP-2026-001',
      invoiceId: 'inv-1',
      invoiceNumber: 'INV-2026-001',
      subscriberId: 'sub-1',
      subscriberName: 'عبدالله محمد السالم',
      amount: 4200,
      paymentMethod: 'BANK_TRANSFER',
      collectedByName: 'ماجد بن فهد الزهراني',
      collectedAt: '2026-11-02',
      notes: 'حوالة بنكية — فاتورة أكتوبر',
      referenceId: 'EXT-RCP-7001',
      syncStatus: 'SYNCED',
    },
  ];

  const regulations: ProjectRegulationItem[] = [
    {
      id: 'reg-1',
      order: 1,
      title: 'موعد قراءة العدادات وإصدار الفواتير',
      description:
        'تُؤخذ قراءات العدادات شهريًا ما بين اليوم الخامس والعشرين وحتى نهاية الشهر الميلادي، وتصدر الفاتورة وفق التسعيرة المعتمدة.',
    },
    {
      id: 'reg-2',
      order: 2,
      title: 'مهلة السداد والاستحقاق',
      description:
        'يلتزم المشترك بسداد الفاتورة خلال 10 أيام من تاريخ إصدارها عبر المحاسب أو محصّل العدادات مع استلام سند قبض رسمي.',
    },
    {
      id: 'reg-3',
      order: 3,
      title: 'حماية العدادات والتوصيلات',
      description:
        'يُمنع العبث بالعداد أو فك الأختام أو سحب توصيلات غير نظامية، ويتحمل المشترك تكلفة إصلاح أي تلف ناتج عن الإهمال.',
    },
    {
      id: 'reg-4',
      order: 4,
      title: 'الإبلاغ عن الأعطال والتسريبات',
      description:
        'في حال ملاحظة تسريب في الشبكة الرئيسية أو توقف العداد، يُرجى التواصل فورًا عبر رقم الشكاوى والطوارئ المعتمد بالمشروع.',
    },
  ];

  const pumpSchedules: PumpScheduleItem[] = [
    {
      id: 'sch-1',
      sector: 'الحي الشمالي',
      days: 'السبت · الإثنين · الأربعاء',
      hours: '06:00 صباحًا — 12:00 ظهرًا',
      notes: 'ضغط الخط الرئيسي منتظم',
    },
    {
      id: 'sch-2',
      sector: 'حي الوادي',
      days: 'الأحد · الثلاثاء · الخميس',
      hours: '06:00 صباحًا — 11:30 صباحًا',
      notes: 'توزيع على خزان الوادي الفرعي',
    },
    {
      id: 'sch-3',
      sector: 'الحي الشرقي',
      days: 'السبت · الثلاثاء · الجمعة',
      hours: '04:00 عصرًا — 09:30 مساءً',
      notes: 'فترة ضخ مسائية',
    },
    {
      id: 'sch-4',
      sector: 'حي المسجد الكبير',
      days: 'يوميًا',
      hours: '05:30 صباحًا — 09:00 صباحًا',
      notes: 'خط مستمر صباحي',
    },
  ];

  return {
    pricing,
    staffAccounts,
    subscribers,
    invoices,
    receipts,
    regulations,
    pumpSchedules,
  };
}

function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-()]+/g, '').trim();
}

function normalizeArabicName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * التنفيذ التجريبي المحلي لواجهة WaterRepository
 * جاهز للاستبدال لاحقًا بـ RemoteApiWaterRepository عبر REST API.
 */
export class LocalWaterRepository implements WaterRepository {
  private loadStore(): PersistedWaterStore {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createInitialStore();
        this.saveStore(initial);
        return initial;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedWaterStore>;
      const fallback = createInitialStore();
      return {
        pricing: { ...fallback.pricing, ...(parsed.pricing ?? {}) },
        staffAccounts: parsed.staffAccounts ?? fallback.staffAccounts,
        subscribers: parsed.subscribers ?? fallback.subscribers,
        invoices: parsed.invoices ?? fallback.invoices,
        receipts: parsed.receipts ?? fallback.receipts,
        regulations: parsed.regulations ?? fallback.regulations,
        pumpSchedules: parsed.pumpSchedules ?? fallback.pumpSchedules,
      };
    } catch {
      return createInitialStore();
    }
  }

  private saveStore(store: PersistedWaterStore): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }

  async authenticateStaff(
    role: Exclude<UserRole, 'SUBSCRIBER'>,
    username: string,
    password: string
  ): Promise<AuthSession> {
    const store = this.loadStore();
    const cleanUser = username.trim().toLowerCase();
    const match = store.staffAccounts.find(
      (entry) => entry.user.role === role && entry.user.username.toLowerCase() === cleanUser
    );
    if (!match || match.password !== password) {
      throw new Error('بيانات الدخول غير صحيحة. يرجى التحقق من اسم المستخدم وكلمة المرور.');
    }
    if (!match.user.isActive) {
      throw new Error('تم إيقاف هذا الحساب من قبل المشرف. يرجى مراجعة إدارة المشروع.');
    }
    return {
      role,
      staff: match.user,
    };
  }

  async authenticateSubscriber(name: string, phone: string): Promise<AuthSession> {
    const store = this.loadStore();
    const cleanName = normalizeArabicName(name);
    const cleanPhone = normalizePhone(phone);

    if (!cleanName || !cleanPhone) {
      throw new Error('يرجى إدخال اسم المشترك ورقم الجوال.');
    }

    const found = store.subscribers.find(
      (sub) =>
        normalizeArabicName(sub.name) === cleanName &&
        normalizePhone(sub.phone) === cleanPhone
    );

    if (!found) {
      throw new Error('لم يتم العثور على مشترك مطابق للاسم ورقم الجوال المدخلين.');
    }
    if (!found.isActive) {
      throw new Error('حساب المشترك موقوف حاليًا، يرجى التواصل مع إدارة المشروع.');
    }

    return {
      role: 'SUBSCRIBER',
      subscriber: found,
    };
  }

  async getPricingSettings(): Promise<PricingSettings> {
    return this.loadStore().pricing;
  }

  async updateAppSettings(settings: UpdateAppSettingsRequest): Promise<PricingSettings> {
    if (
      settings.unitPrice < 0 ||
      settings.monthlySubscription < 0 ||
      Number.isNaN(settings.unitPrice) ||
      Number.isNaN(settings.monthlySubscription)
    ) {
      throw new Error('يجب أن تكون قيم التسعير أرقامًا موجبة صحيحة.');
    }
    if (!settings.appName.trim()) {
      throw new Error('يرجى إدخال اسم التطبيق.');
    }
    const store = this.loadStore();
    store.pricing = {
      ...store.pricing,
      appName: settings.appName.trim(),
      unitPrice: settings.unitPrice,
      monthlySubscription: settings.monthlySubscription,
      complaintsPhone: settings.complaintsPhone.trim(),
      externalDbUrl: settings.externalDbUrl.trim(),
      accountingApiUrl: settings.accountingApiUrl.trim(),
      updatedAt: todayIsoDate(),
    };
    this.saveStore(store);
    return store.pricing;
  }

  async getStaffAccounts(): Promise<StaffUser[]> {
    return this.loadStore().staffAccounts.map((entry) => entry.user);
  }

  async addStaffAccount(request: UpsertStaffRequest): Promise<StaffUser> {
    const store = this.loadStore();
    const cleanUsername = request.username.trim().toLowerCase();
    if (!cleanUsername || !request.fullName.trim() || !request.password?.trim()) {
      throw new Error('يرجى إدخال الاسم الكامل واسم المستخدم وكلمة المرور.');
    }
    if (store.staffAccounts.some((s) => s.user.username.toLowerCase() === cleanUsername)) {
      throw new Error('اسم المستخدم مستخدم بالفعل لموظف آخر.');
    }

    const newUser: StaffUser = {
      id: `staff-${Date.now()}`,
      username: cleanUsername,
      fullName: request.fullName.trim(),
      role: request.role,
      jobTitle: request.jobTitle.trim() || 'موظف بالمشروع',
      isActive: request.isActive,
    };

    store.staffAccounts = [{ user: newUser, password: request.password.trim() }, ...store.staffAccounts];
    this.saveStore(store);
    return newUser;
  }

  async updateStaffAccount(id: string, request: UpsertStaffRequest): Promise<StaffUser> {
    const store = this.loadStore();
    const cleanUsername = request.username.trim().toLowerCase();
    if (!cleanUsername || !request.fullName.trim()) {
      throw new Error('يرجى إدخال الاسم الكامل واسم المستخدم.');
    }
    if (
      store.staffAccounts.some(
        (s) => s.user.id !== id && s.user.username.toLowerCase() === cleanUsername
      )
    ) {
      throw new Error('اسم المستخدم مسجل لموظف آخر.');
    }

    let updatedUser: StaffUser | undefined;
    store.staffAccounts = store.staffAccounts.map((entry) => {
      if (entry.user.id !== id) return entry;
      updatedUser = {
        ...entry.user,
        username: cleanUsername,
        fullName: request.fullName.trim(),
        role: request.role,
        jobTitle: request.jobTitle.trim() || entry.user.jobTitle,
        isActive: request.isActive,
      };
      return {
        user: updatedUser,
        password: request.password?.trim() ? request.password.trim() : entry.password,
      };
    });

    if (!updatedUser) {
      throw new Error('حساب الموظف غير موجود.');
    }
    this.saveStore(store);
    return updatedUser;
  }

  async toggleStaffStatus(id: string): Promise<StaffUser> {
    const store = this.loadStore();
    let updated: StaffUser | undefined;
    store.staffAccounts = store.staffAccounts.map((entry) => {
      if (entry.user.id !== id) return entry;
      updated = { ...entry.user, isActive: !entry.user.isActive };
      return { ...entry, user: updated };
    });
    if (!updated) {
      throw new Error('الموظف غير موجود.');
    }
    this.saveStore(store);
    return updated;
  }

  async getSubscribers(): Promise<Subscriber[]> {
    return this.loadStore().subscribers;
  }

  async addSubscriber(request: AddSubscriberRequest): Promise<Subscriber> {
    const store = this.loadStore();
    const cleanName = normalizeArabicName(request.name);
    const cleanPhone = normalizePhone(request.phone);
    const cleanMeter = request.meterNumber.trim().toUpperCase();

    if (!cleanName || !cleanPhone || !cleanMeter) {
      throw new Error('يرجى تعبئة الاسم ورقم الجوال ورقم العداد.');
    }

    if (store.subscribers.some((s) => normalizePhone(s.phone) === cleanPhone)) {
      throw new Error('رقم الجوال مسجل مسبقًا لمشترك آخر.');
    }

    if (store.subscribers.some((s) => s.meterNumber.toUpperCase() === cleanMeter)) {
      throw new Error('رقم العداد مسجل مسبقًا.');
    }

    const newSub: Subscriber = {
      id: `sub-${Date.now()}`,
      name: cleanName,
      phone: cleanPhone,
      meterNumber: cleanMeter,
      neighborhood: request.neighborhood.trim() || 'الحي العام',
      previousReading: Math.max(0, Number(request.initialReading) || 0),
      lastReadDate: todayIsoDate(),
      isActive: true,
    };

    store.subscribers = [newSub, ...store.subscribers];
    this.saveStore(store);
    return newSub;
  }

  async updateSubscriber(id: string, request: UpdateSubscriberRequest): Promise<Subscriber> {
    const store = this.loadStore();
    const cleanName = normalizeArabicName(request.name);
    const cleanPhone = normalizePhone(request.phone);
    const cleanMeter = request.meterNumber.trim().toUpperCase();

    if (!cleanName || !cleanPhone || !cleanMeter) {
      throw new Error('يرجى تعبئة الاسم ورقم الجوال ورقم العداد.');
    }

    if (
      store.subscribers.some(
        (s) => s.id !== id && normalizePhone(s.phone) === cleanPhone
      )
    ) {
      throw new Error('رقم الجوال مسجل لمشترك آخر.');
    }

    if (
      store.subscribers.some(
        (s) => s.id !== id && s.meterNumber.toUpperCase() === cleanMeter
      )
    ) {
      throw new Error('رقم العداد مسجل لمشترك آخر.');
    }

    let updated: Subscriber | undefined;
    store.subscribers = store.subscribers.map((sub) => {
      if (sub.id !== id) return sub;
      updated = {
        ...sub,
        name: cleanName,
        phone: cleanPhone,
        meterNumber: cleanMeter,
        neighborhood: request.neighborhood.trim() || sub.neighborhood,
        previousReading: Math.max(0, Number(request.previousReading) || 0),
        isActive: request.isActive,
      };
      return updated;
    });

    if (!updated) {
      throw new Error('المشترك غير موجود.');
    }
    this.saveStore(store);
    return updated;
  }

  async getInvoices(subscriberId?: string): Promise<Invoice[]> {
    const invoices = this.loadStore().invoices;
    if (!subscriberId) return invoices;
    return invoices.filter((inv) => inv.subscriberId === subscriberId);
  }

  async submitMeterReadingAndCreateInvoice(request: NewMeterReadingRequest): Promise<Invoice> {
    const store = this.loadStore();
    const subscriber = store.subscribers.find((s) => s.id === request.subscriberId);
    if (!subscriber) {
      throw new Error('المشترك غير موجود.');
    }

    if (request.newReading < subscriber.previousReading) {
      throw new Error(
        `القراءة الجديدة (${request.newReading}) لا يمكن أن تكون أقل من القراءة السابقة (${subscriber.previousReading}).`
      );
    }

    const consumedUnits = request.newReading - subscriber.previousReading;
    const totalAmount = calculateInvoiceTotal(
      consumedUnits,
      store.pricing.unitPrice,
      store.pricing.monthlySubscription
    );

    const sequence = store.invoices.length + 1;
    const paddedSeq = String(sequence).padStart(3, '0');
    const invoiceNumber = `INV-2026-${paddedSeq}`;
    const referenceId = `EXT-INV-${9000 + sequence}`;

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      subscriberId: subscriber.id,
      subscriberName: subscriber.name,
      meterNumber: subscriber.meterNumber,
      billingMonth: request.billingMonth.trim() || 'ديسمبر 2026',
      previousReading: subscriber.previousReading,
      currentReading: request.newReading,
      consumedUnits,
      unitPriceSnapshot: store.pricing.unitPrice,
      monthlySubscriptionSnapshot: store.pricing.monthlySubscription,
      totalAmount,
      paidAmount: 0,
      status: 'UNPAID',
      issuedAt: todayIsoDate(),
      issuedByName: request.collectorName,
      referenceId,
      syncStatus: 'PENDING',
    };

    store.subscribers = store.subscribers.map((s) =>
      s.id === subscriber.id
        ? { ...s, previousReading: request.newReading, lastReadDate: todayIsoDate() }
        : s
    );
    store.invoices = [newInvoice, ...store.invoices];
    this.saveStore(store);

    return newInvoice;
  }

  async getReceipts(subscriberId?: string): Promise<PaymentReceipt[]> {
    const receipts = this.loadStore().receipts;
    if (!subscriberId) return receipts;
    return receipts.filter((r) => r.subscriberId === subscriberId);
  }

  async recordPaymentReceipt(request: CreateReceiptRequest): Promise<PaymentReceipt> {
    const store = this.loadStore();
    const invoice = store.invoices.find((inv) => inv.id === request.invoiceId);
    if (!invoice) {
      throw new Error('الفاتورة المطلوبة غير موجودة.');
    }

    const remaining = invoice.totalAmount - invoice.paidAmount;
    if (request.amount <= 0) {
      throw new Error('يجب أن يكون مبلغ التحصيل أكبر من صفر.');
    }
    if (request.amount > remaining) {
      throw new Error(`المبلغ المدخل يتجاوز المتبقي على الفاتورة (${remaining} ريال).`);
    }

    const sequence = store.receipts.length + 1;
    const paddedSeq = String(sequence).padStart(3, '0');
    const receiptNumber = `RCP-2026-${paddedSeq}`;
    const referenceId = `EXT-RCP-${7000 + sequence}`;

    const newReceipt: PaymentReceipt = {
      id: `rcp-${Date.now()}`,
      receiptNumber,
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      subscriberId: invoice.subscriberId,
      subscriberName: invoice.subscriberName,
      amount: request.amount,
      paymentMethod: request.paymentMethod,
      collectedByName: request.collectedByName,
      collectedAt: todayIsoDate(),
      notes: request.notes?.trim() || undefined,
      referenceId,
      syncStatus: 'PENDING',
    };

    const newPaidAmount = invoice.paidAmount + request.amount;
    const newStatus =
      newPaidAmount >= invoice.totalAmount ? 'PAID' : newPaidAmount > 0 ? 'PARTIAL' : 'UNPAID';

    store.invoices = store.invoices.map((inv) =>
      inv.id === invoice.id
        ? { ...inv, paidAmount: newPaidAmount, status: newStatus }
        : inv
    );
    store.receipts = [newReceipt, ...store.receipts];
    this.saveStore(store);

    return newReceipt;
  }

  async getRegulations(): Promise<ProjectRegulationItem[]> {
    return [...this.loadStore().regulations].sort((a, b) => a.order - b.order);
  }

  async addRegulation(title: string, description: string): Promise<ProjectRegulationItem> {
    if (!title.trim() || !description.trim()) {
      throw new Error('يرجى كتابة عنوان البند ونصه.');
    }
    const store = this.loadStore();
    const nextOrder =
      store.regulations.length > 0
        ? Math.max(...store.regulations.map((r) => r.order)) + 1
        : 1;
    const created: ProjectRegulationItem = {
      id: `reg-${Date.now()}`,
      order: nextOrder,
      title: title.trim(),
      description: description.trim(),
    };
    store.regulations = [...store.regulations, created];
    this.saveStore(store);
    return created;
  }

  async updateRegulation(
    id: string,
    title: string,
    description: string
  ): Promise<ProjectRegulationItem> {
    if (!title.trim() || !description.trim()) {
      throw new Error('يرجى كتابة عنوان البند ونصه.');
    }
    const store = this.loadStore();
    let updated: ProjectRegulationItem | undefined;
    store.regulations = store.regulations.map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, title: title.trim(), description: description.trim() };
      return updated;
    });
    if (!updated) throw new Error('البند غير موجود.');
    this.saveStore(store);
    return updated;
  }

  async deleteRegulation(id: string): Promise<void> {
    const store = this.loadStore();
    store.regulations = store.regulations
      .filter((item) => item.id !== id)
      .map((item, idx) => ({ ...item, order: idx + 1 }));
    this.saveStore(store);
  }

  async getPumpSchedules(): Promise<PumpScheduleItem[]> {
    return this.loadStore().pumpSchedules;
  }

  async addPumpSchedule(item: Omit<PumpScheduleItem, 'id'>): Promise<PumpScheduleItem> {
    if (!item.sector.trim() || !item.days.trim() || !item.hours.trim()) {
      throw new Error('يرجى إدخال القطاع وأيام وساعات الضخ.');
    }
    const store = this.loadStore();
    const created: PumpScheduleItem = {
      id: `sch-${Date.now()}`,
      sector: item.sector.trim(),
      days: item.days.trim(),
      hours: item.hours.trim(),
      notes: item.notes?.trim() || undefined,
    };
    store.pumpSchedules = [...store.pumpSchedules, created];
    this.saveStore(store);
    return created;
  }

  async updatePumpSchedule(
    id: string,
    item: Omit<PumpScheduleItem, 'id'>
  ): Promise<PumpScheduleItem> {
    if (!item.sector.trim() || !item.days.trim() || !item.hours.trim()) {
      throw new Error('يرجى إدخال القطاع وأيام وساعات الضخ.');
    }
    const store = this.loadStore();
    let updated: PumpScheduleItem | undefined;
    store.pumpSchedules = store.pumpSchedules.map((sch) => {
      if (sch.id !== id) return sch;
      updated = {
        ...sch,
        sector: item.sector.trim(),
        days: item.days.trim(),
        hours: item.hours.trim(),
        notes: item.notes?.trim() || undefined,
      };
      return updated;
    });
    if (!updated) throw new Error('جدول التشغيل غير موجود.');
    this.saveStore(store);
    return updated;
  }

  async deletePumpSchedule(id: string): Promise<void> {
    const store = this.loadStore();
    store.pumpSchedules = store.pumpSchedules.filter((sch) => sch.id !== id);
    this.saveStore(store);
  }

  async syncInvoiceWithExternalApi(invoiceId: string): Promise<Invoice> {
    const store = this.loadStore();
    let updated: Invoice | undefined;
    store.invoices = store.invoices.map((inv) => {
      if (inv.id === invoiceId) {
        updated = { ...inv, syncStatus: 'SYNCED' as SyncStatus };
        return updated;
      }
      return inv;
    });
    if (!updated) {
      throw new Error('الفاتورة غير موجودة للمزامنة.');
    }
    this.saveStore(store);
    return updated;
  }

  async syncReceiptWithExternalApi(receiptId: string): Promise<PaymentReceipt> {
    const store = this.loadStore();
    let updated: PaymentReceipt | undefined;
    store.receipts = store.receipts.map((rcp) => {
      if (rcp.id === receiptId) {
        updated = { ...rcp, syncStatus: 'SYNCED' as SyncStatus };
        return updated;
      }
      return rcp;
    });
    if (!updated) {
      throw new Error('سند القبض غير موجود للمزامنة.');
    }
    this.saveStore(store);
    return updated;
  }

  async syncAllPendingRecords(): Promise<{ syncedCount: number }> {
    const store = this.loadStore();
    let syncedCount = 0;

    store.invoices = store.invoices.map((inv) => {
      if (inv.syncStatus !== 'SYNCED') {
        syncedCount += 1;
        return { ...inv, syncStatus: 'SYNCED' };
      }
      return inv;
    });

    store.receipts = store.receipts.map((rcp) => {
      if (rcp.syncStatus !== 'SYNCED') {
        syncedCount += 1;
        return { ...rcp, syncStatus: 'SYNCED' };
      }
      return rcp;
    });

    this.saveStore(store);
    return { syncedCount };
  }

  async syncPendingWithAccountingApi(customApiUrl?: string): Promise<AccountingSyncResult> {
    const store = this.loadStore();
    const apiEndpoint = (
      customApiUrl ??
      store.pricing.accountingApiUrl ??
      'https://accounting-demo.villagewater.local/api/v1/post-entries'
    ).trim();

    if (!apiEndpoint) {
      throw new Error('يرجى تحديد رابط API للنظام المحاسبي في الإعدادات قبل الترحيل.');
    }

    const pendingInvoices = store.invoices.filter((inv) => inv.syncStatus !== 'SYNCED');
    const pendingReceipts = store.receipts.filter((rcp) => rcp.syncStatus !== 'SYNCED');

    const payload: AccountingSyncPayload = {
      exportedAt: new Date().toISOString(),
      apiEndpoint,
      invoices: pendingInvoices,
      receipts: pendingReceipts,
    };

    const payloadJson = JSON.stringify(payload, null, 2);

    if (pendingInvoices.length === 0 && pendingReceipts.length === 0) {
      return {
        syncedInvoicesCount: 0,
        syncedReceiptsCount: 0,
        failedCount: 0,
        usedDemoFallback: false,
        payloadJson,
        message: 'جميع الفواتير وسندات القبض مرحّلة ومتزامنة بالفعل.',
      };
    }

    const isDemoEndpoint =
      apiEndpoint.includes('villagewater.local') || apiEndpoint.includes('.example');

    let succeeded = false;
    let usedDemoFallback = false;

    if (isDemoEndpoint) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      succeeded = true;
      usedDemoFallback = true;
    } else {
      try {
        const response = await fetch(apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payloadJson,
        });
        succeeded = response.ok;
      } catch {
        succeeded = false;
      }
    }

    if (succeeded) {
      store.invoices = store.invoices.map((inv) =>
        inv.syncStatus !== 'SYNCED' ? { ...inv, syncStatus: 'SYNCED' } : inv
      );
      store.receipts = store.receipts.map((rcp) =>
        rcp.syncStatus !== 'SYNCED' ? { ...rcp, syncStatus: 'SYNCED' } : rcp
      );
      this.saveStore(store);

      return {
        syncedInvoicesCount: pendingInvoices.length,
        syncedReceiptsCount: pendingReceipts.length,
        failedCount: 0,
        usedDemoFallback,
        payloadJson,
        message: `تم ترحيل ${pendingInvoices.length} فاتورة و ${pendingReceipts.length} سند قبض بصيغة JSON بنجاح.`,
      };
    }

    store.invoices = store.invoices.map((inv) =>
      inv.syncStatus === 'PENDING' ? { ...inv, syncStatus: 'FAILED' } : inv
    );
    store.receipts = store.receipts.map((rcp) =>
      rcp.syncStatus === 'PENDING' ? { ...rcp, syncStatus: 'FAILED' } : rcp
    );
    this.saveStore(store);

    return {
      syncedInvoicesCount: 0,
      syncedReceiptsCount: 0,
      failedCount: pendingInvoices.length + pendingReceipts.length,
      usedDemoFallback: false,
      payloadJson,
      message: `تعذر الاتصال بالخادم (${apiEndpoint}). تم تحديث حالة السجلات إلى FAILED ويمكنك معاينة ملف JSON.`,
    };
  }

  async resetDemoData(): Promise<void> {
    const initial = createInitialStore();
    this.saveStore(initial);
  }
}

export const waterRepository: WaterRepository = new LocalWaterRepository();
