package com.villagewater.app.data.repository

import com.villagewater.app.data.model.AccountingSyncResult
import com.villagewater.app.data.model.AuthSession
import com.villagewater.app.data.model.Invoice
import com.villagewater.app.data.model.InvoiceStatus
import com.villagewater.app.data.model.PaymentMethod
import com.villagewater.app.data.model.PaymentReceipt
import com.villagewater.app.data.model.PricingSettings
import com.villagewater.app.data.model.ProjectRegulationItem
import com.villagewater.app.data.model.PumpScheduleItem
import com.villagewater.app.data.model.StaffUser
import com.villagewater.app.data.model.Subscriber
import com.villagewater.app.data.model.SyncStatus
import com.villagewater.app.data.model.UserRole
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

/**
 * واجهة مستودع البيانات المفصولة (WaterRepository)
 * يمكن استبدال التنفيذ التجريبي بـ RestApiWaterRepository عند الربط مع الخادم والنظام المحاسبي.
 */
interface WaterRepository {
    val pricingSettings: Flow<PricingSettings>
    val staffUsers: Flow<List<StaffUser>>
    val subscribers: Flow<List<Subscriber>>
    val invoices: Flow<List<Invoice>>
    val receipts: Flow<List<PaymentReceipt>>
    val regulations: Flow<List<ProjectRegulationItem>>
    val pumpSchedules: Flow<List<PumpScheduleItem>>

    suspend fun authenticateStaff(
        role: UserRole,
        username: String,
        password: String
    ): Result<AuthSession.StaffSession>

    suspend fun authenticateSubscriber(
        name: String,
        phone: String
    ): Result<AuthSession.SubscriberSession>

    suspend fun updateAppSettings(settings: PricingSettings)

    suspend fun addStaffUser(fullName: String, username: String, password: String, role: UserRole, jobTitle: String)
    suspend fun toggleStaffActive(staffId: String)

    suspend fun addSubscriber(name: String, phone: String, meterNumber: String, neighborhood: String, initialReading: Int)
    suspend fun updateSubscriber(id: String, name: String, phone: String, meterNumber: String, neighborhood: String, reading: Int)

    suspend fun addRegulation(title: String, description: String)
    suspend fun updateRegulation(id: String, title: String, description: String)
    suspend fun deleteRegulation(id: String)

    suspend fun addPumpSchedule(sector: String, days: String, hours: String, notes: String)
    suspend fun updatePumpSchedule(id: String, sector: String, days: String, hours: String, notes: String)
    suspend fun deletePumpSchedule(id: String)

    suspend fun submitMeterReadingAndCreateInvoice(
        subscriberId: String,
        newReading: Int,
        billingMonth: String
    ): Result<Invoice>

    suspend fun recordPaymentReceipt(
        invoiceId: String,
        amount: Double,
        paymentMethod: PaymentMethod,
        collectedByName: String
    ): Result<PaymentReceipt>

    suspend fun syncRecordWithExternalApi(referenceId: String)
    suspend fun syncPendingWithAccountingApi(customApiUrl: String? = null): AccountingSyncResult
}

class InMemoryWaterRepository : WaterRepository {

    private val staffPasswords = mutableMapOf(
        "staff-admin-1" to "123456",
        "staff-acc-1" to "123456",
        "staff-col-1" to "123456"
    )

    private val _staffUsers = MutableStateFlow(
        listOf(
            StaffUser("staff-admin-1", "admin", "أحمد بن سعيد العمري", UserRole.ADMIN, "مشرف مشروع مياه القرية", true),
            StaffUser("staff-acc-1", "accountant", "ماجد بن فهد الزهراني", UserRole.ACCOUNTANT, "المحاسب المالي", true),
            StaffUser("staff-col-1", "collector", "ياسر بن علي الغامدي", UserRole.COLLECTOR, "محصّل قراءات العدادات", true)
        )
    )
    override val staffUsers: Flow<List<StaffUser>> = _staffUsers.asStateFlow()

    private val _pricingSettings = MutableStateFlow(PricingSettings())
    override val pricingSettings: Flow<PricingSettings> = _pricingSettings.asStateFlow()

    private val _subscribers = MutableStateFlow(
        listOf(
            Subscriber("sub-1", "عبدالله محمد السالم", "0501234567", "WM-1001", "الحي الشمالي", 142, "2026-11-28"),
            Subscriber("sub-2", "سعد ناصر القحطاني", "0559876543", "WM-1002", "حي الوادي", 89, "2026-11-28"),
            Subscriber("sub-3", "فهد إبراهيم العتيبي", "0543217890", "WM-1003", "الحي الشرقي", 215, "2026-11-27"),
            Subscriber("sub-4", "خالد صالح الدوسري", "0567788990", "WM-1004", "حي المسجد الكبير", 64, "2026-11-27"),
            Subscriber("sub-5", "سلطان عبدالرحمن الحربي", "0531122334", "WM-1005", "الحي الشمالي", 104, "2026-10-30")
        )
    )
    override val subscribers: Flow<List<Subscriber>> = _subscribers.asStateFlow()

    private val _invoices = MutableStateFlow(
        listOf(
            Invoice("inv-5", "INV-2026-005", "sub-1", "عبدالله محمد السالم", "WM-1001", "نوفمبر 2026", 138, 142, 4, 500.0, 200.0, 2200.0, 0.0, InvoiceStatus.UNPAID, "2026-11-28", "EXT-INV-9005", SyncStatus.PENDING),
            Invoice("inv-4", "INV-2026-004", "sub-4", "خالد صالح الدوسري", "WM-1004", "نوفمبر 2026", 61, 64, 3, 500.0, 200.0, 1700.0, 0.0, InvoiceStatus.UNPAID, "2026-11-27", "EXT-INV-9004", SyncStatus.FAILED),
            Invoice("inv-2", "INV-2026-002", "sub-2", "سعد ناصر القحطاني", "WM-1002", "نوفمبر 2026", 82, 89, 7, 500.0, 200.0, 3700.0, 2000.0, InvoiceStatus.PARTIAL, "2026-11-28", "EXT-INV-9002", SyncStatus.SYNCED),
            Invoice("inv-3", "INV-2026-003", "sub-3", "فهد إبراهيم العتيبي", "WM-1003", "نوفمبر 2026", 210, 215, 5, 500.0, 200.0, 2700.0, 2700.0, InvoiceStatus.PAID, "2026-11-27", "EXT-INV-9003", SyncStatus.SYNCED),
            Invoice("inv-1", "INV-2026-001", "sub-1", "عبدالله محمد السالم", "WM-1001", "أكتوبر 2026", 130, 138, 8, 500.0, 200.0, 4200.0, 4200.0, InvoiceStatus.PAID, "2026-10-29", "EXT-INV-9001", SyncStatus.SYNCED)
        )
    )
    override val invoices: Flow<List<Invoice>> = _invoices.asStateFlow()

    private val _receipts = MutableStateFlow(
        listOf(
            PaymentReceipt("rcp-2", "RCP-2026-002", "inv-2", "INV-2026-002", "sub-2", "سعد ناصر القحطاني", 2000.0, PaymentMethod.CASH, "ماجد بن فهد الزهراني", "2026-11-30", "EXT-RCP-7002", SyncStatus.PENDING),
            PaymentReceipt("rcp-3", "RCP-2026-003", "inv-3", "INV-2026-003", "sub-3", "فهد إبراهيم العتيبي", 2700.0, PaymentMethod.POS_CARD, "ماجد بن فهد الزهراني", "2026-11-29", "EXT-RCP-7003", SyncStatus.SYNCED),
            PaymentReceipt("rcp-1", "RCP-2026-001", "inv-1", "INV-2026-001", "sub-1", "عبدالله محمد السالم", 4200.0, PaymentMethod.BANK_TRANSFER, "ماجد بن فهد الزهراني", "2026-11-02", "EXT-RCP-7001", SyncStatus.SYNCED)
        )
    )
    override val receipts: Flow<List<PaymentReceipt>> = _receipts.asStateFlow()

    private val _regulations = MutableStateFlow(
        listOf(
            ProjectRegulationItem("reg-1", 1, "موعد قراءة العدادات وإصدار الفواتير", "تُؤخذ قراءات العدادات شهريًا ما بين اليوم 25 ونهاية الشهر، وتصدر الفاتورة وفق التسعيرة المعتمدة."),
            ProjectRegulationItem("reg-2", 2, "مهلة السداد والاستحقاق", "يلتزم المشترك بسداد الفاتورة خلال 10 أيام من تاريخ إصدارها مع استلام سند قبض رسمي."),
            ProjectRegulationItem("reg-3", 3, "حماية العدادات والتوصيلات", "يُمنع العبث بالعداد أو فك الأختام أو سحب توصيلات غير نظامية."),
            ProjectRegulationItem("reg-4", 4, "الإبلاغ عن الأعطال والتسريبات", "يُرجى التواصل فورًا عبر رقم الشكاوى المعتمد عند ملاحظة أي تسريب في الشبكة.")
        )
    )
    override val regulations: Flow<List<ProjectRegulationItem>> = _regulations.asStateFlow()

    private val _pumpSchedules = MutableStateFlow(
        listOf(
            PumpScheduleItem("sch-1", "الحي الشمالي", "السبت · الإثنين · الأربعاء", "06:00 صباحًا — 12:00 ظهرًا", "ضغط الخط الرئيسي منتظم"),
            PumpScheduleItem("sch-2", "حي الوادي", "الأحد · الثلاثاء · الخميس", "06:00 صباحًا — 11:30 صباحًا", "توزيع على خزان الوادي"),
            PumpScheduleItem("sch-3", "الحي الشرقي", "السبت · الثلاثاء · الجمعة", "04:00 عصرًا — 09:30 مساءً", "فترة ضخ مسائية"),
            PumpScheduleItem("sch-4", "حي المسجد الكبير", "يوميًا", "05:30 صباحًا — 09:00 صباحًا", "خط صباحي")
        )
    )
    override val pumpSchedules: Flow<List<PumpScheduleItem>> = _pumpSchedules.asStateFlow()

    override suspend fun authenticateStaff(
        role: UserRole,
        username: String,
        password: String
    ): Result<AuthSession.StaffSession> {
        val user = _staffUsers.value.firstOrNull {
            it.role == role && it.username.equals(username.trim(), ignoreCase = true)
        } ?: return Result.failure(IllegalArgumentException("بيانات الدخول غير صحيحة."))

        if (staffPasswords[user.id] != password) {
            return Result.failure(IllegalArgumentException("كلمة المرور غير صحيحة."))
        }
        if (!user.isActive) {
            return Result.failure(IllegalArgumentException("تم إيقاف هذا الحساب من قبل المشرف."))
        }
        return Result.success(AuthSession.StaffSession(user))
    }

    override suspend fun authenticateSubscriber(
        name: String,
        phone: String
    ): Result<AuthSession.SubscriberSession> {
        val cleanName = name.trim()
        val cleanPhone = phone.trim()
        val match = _subscribers.value.firstOrNull {
            it.name.trim() == cleanName && it.phone.trim() == cleanPhone
        } ?: return Result.failure(IllegalArgumentException("لم يتم العثور على المشترك."))
        return Result.success(AuthSession.SubscriberSession(match))
    }

    override suspend fun updateAppSettings(settings: PricingSettings) {
        _pricingSettings.value = settings
    }

    override suspend fun addStaffUser(
        fullName: String,
        username: String,
        password: String,
        role: UserRole,
        jobTitle: String
    ) {
        val id = "staff-${_staffUsers.value.size + 1}"
        staffPasswords[id] = password
        val user = StaffUser(id, username.trim().lowercase(), fullName.trim(), role, jobTitle.trim(), true)
        _staffUsers.update { listOf(user) + it }
    }

    override suspend fun toggleStaffActive(staffId: String) {
        _staffUsers.update { list ->
            list.map { if (it.id == staffId) it.copy(isActive = !it.isActive) else it }
        }
    }

    override suspend fun addSubscriber(
        name: String,
        phone: String,
        meterNumber: String,
        neighborhood: String,
        initialReading: Int
    ) {
        val id = "sub-${_subscribers.value.size + 1}"
        val sub = Subscriber(id, name.trim(), phone.trim(), meterNumber.trim().uppercase(), neighborhood.trim(), initialReading, "2026-12-08", true)
        _subscribers.update { listOf(sub) + it }
    }

    override suspend fun updateSubscriber(
        id: String,
        name: String,
        phone: String,
        meterNumber: String,
        neighborhood: String,
        reading: Int
    ) {
        _subscribers.update { list ->
            list.map {
                if (it.id == id) it.copy(name = name, phone = phone, meterNumber = meterNumber, neighborhood = neighborhood, previousReading = reading)
                else it
            }
        }
    }

    override suspend fun addRegulation(title: String, description: String) {
        val nextOrder = (_regulations.value.maxOfOrNull { it.order } ?: 0) + 1
        _regulations.update { it + ProjectRegulationItem("reg-$nextOrder", nextOrder, title.trim(), description.trim()) }
    }

    override suspend fun updateRegulation(id: String, title: String, description: String) {
        _regulations.update { list ->
            list.map { if (it.id == id) it.copy(title = title.trim(), description = description.trim()) else it }
        }
    }

    override suspend fun deleteRegulation(id: String) {
        _regulations.update { list ->
            list.filterNot { it.id == id }.mapIndexed { index, item -> item.copy(order = index + 1) }
        }
    }

    override suspend fun addPumpSchedule(sector: String, days: String, hours: String, notes: String) {
        val id = "sch-${_pumpSchedules.value.size + 1}"
        _pumpSchedules.update { it + PumpScheduleItem(id, sector.trim(), days.trim(), hours.trim(), notes.trim()) }
    }

    override suspend fun updatePumpSchedule(id: String, sector: String, days: String, hours: String, notes: String) {
        _pumpSchedules.update { list ->
            list.map { if (it.id == id) it.copy(sector = sector.trim(), days = days.trim(), hours = hours.trim(), notes = notes.trim()) else it }
        }
    }

    override suspend fun deletePumpSchedule(id: String) {
        _pumpSchedules.update { list -> list.filterNot { it.id == id } }
    }

    override suspend fun submitMeterReadingAndCreateInvoice(
        subscriberId: String,
        newReading: Int,
        billingMonth: String
    ): Result<Invoice> {
        val subscriber = _subscribers.value.firstOrNull { it.id == subscriberId }
            ?: return Result.failure(IllegalArgumentException("المشترك غير موجود."))
        if (newReading < subscriber.previousReading) {
            return Result.failure(IllegalArgumentException("القراءة الجديدة أقل من السابقة."))
        }

        val pricing = _pricingSettings.value
        val consumed = newReading - subscriber.previousReading
        val total = pricing.calculateInvoiceTotal(consumed)
        val seq = _invoices.value.size + 1

        val invoice = Invoice(
            id = "inv-$seq",
            invoiceNumber = "INV-2026-${seq.toString().padStart(3, '0')}",
            subscriberId = subscriber.id,
            subscriberName = subscriber.name,
            meterNumber = subscriber.meterNumber,
            billingMonth = billingMonth,
            previousReading = subscriber.previousReading,
            currentReading = newReading,
            consumedUnits = consumed,
            unitPriceSnapshot = pricing.unitPrice,
            monthlySubscriptionSnapshot = pricing.monthlySubscription,
            totalAmount = total,
            paidAmount = 0.0,
            status = InvoiceStatus.UNPAID,
            issuedAt = "2026-12-08",
            referenceId = "EXT-INV-${9000 + seq}",
            syncStatus = SyncStatus.PENDING
        )

        _subscribers.update { list ->
            list.map { if (it.id == subscriberId) it.copy(previousReading = newReading) else it }
        }
        _invoices.update { listOf(invoice) + it }
        return Result.success(invoice)
    }

    override suspend fun recordPaymentReceipt(
        invoiceId: String,
        amount: Double,
        paymentMethod: PaymentMethod,
        collectedByName: String
    ): Result<PaymentReceipt> {
        val invoice = _invoices.value.firstOrNull { it.id == invoiceId }
            ?: return Result.failure(IllegalArgumentException("الفاتورة غير موجودة."))
        val seq = _receipts.value.size + 1

        val receipt = PaymentReceipt(
            id = "rcp-$seq",
            receiptNumber = "RCP-2026-${seq.toString().padStart(3, '0')}",
            invoiceId = invoice.id,
            invoiceNumber = invoice.invoiceNumber,
            subscriberId = invoice.subscriberId,
            subscriberName = invoice.subscriberName,
            amount = amount,
            paymentMethod = paymentMethod,
            collectedByName = collectedByName,
            collectedAt = "2026-12-08",
            referenceId = "EXT-RCP-${7000 + seq}",
            syncStatus = SyncStatus.PENDING
        )

        val newPaid = invoice.paidAmount + amount
        val newStatus = if (newPaid >= invoice.totalAmount) InvoiceStatus.PAID else InvoiceStatus.PARTIAL
        _invoices.update { list ->
            list.map { if (it.id == invoiceId) it.copy(paidAmount = newPaid, status = newStatus) else it }
        }
        _receipts.update { listOf(receipt) + it }
        return Result.success(receipt)
    }

    override suspend fun syncRecordWithExternalApi(referenceId: String) {
        _invoices.update { list ->
            list.map { if (it.referenceId == referenceId) it.copy(syncStatus = SyncStatus.SYNCED) else it }
        }
        _receipts.update { list ->
            list.map { if (it.referenceId == referenceId) it.copy(syncStatus = SyncStatus.SYNCED) else it }
        }
    }

    override suspend fun syncPendingWithAccountingApi(customApiUrl: String?): AccountingSyncResult {
        val endpoint = (customApiUrl ?: _pricingSettings.value.accountingApiUrl).trim()
        val pendingInvoices = _invoices.value.filter { it.syncStatus != SyncStatus.SYNCED }
        val pendingReceipts = _receipts.value.filter { it.syncStatus != SyncStatus.SYNCED }

        val jsonInvoices = pendingInvoices.joinToString(",") {
            """{"invoiceNumber":"${it.invoiceNumber}","referenceId":"${it.referenceId}","totalAmount":${it.totalAmount},"paidAmount":${it.paidAmount}}"""
        }
        val jsonReceipts = pendingReceipts.joinToString(",") {
            """{"receiptNumber":"${it.receiptNumber}","referenceId":"${it.referenceId}","amount":${it.amount}}"""
        }
        val payloadJson = """{"apiEndpoint":"$endpoint","invoices":[$jsonInvoices],"receipts":[$jsonReceipts]}"""

        if (pendingInvoices.isEmpty() && pendingReceipts.isEmpty()) {
            return AccountingSyncResult(0, 0, payloadJson, "جميع السجلات مرحلة ومتزامنة بالفعل.")
        }

        _invoices.update { list -> list.map { it.copy(syncStatus = SyncStatus.SYNCED) } }
        _receipts.update { list -> list.map { it.copy(syncStatus = SyncStatus.SYNCED) } }

        val count = pendingInvoices.size + pendingReceipts.size
        return AccountingSyncResult(count, 0, payloadJson, "تم ترحيل $count سجل بصيغة JSON إلى $endpoint")
    }
}
