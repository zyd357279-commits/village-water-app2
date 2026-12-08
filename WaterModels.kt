package com.villagewater.app.data.model

enum class UserRole(val arabicLabel: String) {
    ADMIN("المشرف"),
    ACCOUNTANT("المحاسب"),
    COLLECTOR("محصّل العدادات"),
    SUBSCRIBER("المشترك")
}

enum class SyncStatus(val arabicLabel: String) {
    SYNCED("تمت المزامنة"),
    PENDING("بانتظار المزامنة"),
    FAILED("تعذرت المزامنة")
}

enum class InvoiceStatus(val arabicLabel: String) {
    UNPAID("غير مسددة"),
    PARTIAL("سداد جزئي"),
    PAID("مسددة بالكامل")
}

enum class PaymentMethod(val arabicLabel: String) {
    CASH("نقدي"),
    BANK_TRANSFER("تحويل بنكي"),
    POS_CARD("شبكة / بطاقة")
}

data class PricingSettings(
    val appName: String = "مشروع مياه القرية",
    val unitPrice: Double = 500.0,
    val monthlySubscription: Double = 200.0,
    val currencyLabel: String = "ريال",
    val complaintsPhone: String = "0501112233",
    val externalDbUrl: String = "https://db-demo.villagewater.local/api/v1",
    val accountingApiUrl: String = "https://accounting-demo.villagewater.local/api/v1/post-entries"
) {
    fun calculateInvoiceTotal(consumedUnits: Int): Double {
        return (consumedUnits * unitPrice) + monthlySubscription
    }
}

data class AccountingSyncResult(
    val syncedCount: Int,
    val failedCount: Int,
    val payloadJson: String,
    val message: String
)

data class StaffUser(
    val id: String,
    val username: String,
    val fullName: String,
    val role: UserRole,
    val jobTitle: String,
    val isActive: Boolean = true
)

data class Subscriber(
    val id: String,
    val name: String,
    val phone: String,
    val meterNumber: String,
    val neighborhood: String,
    val previousReading: Int,
    val lastReadDate: String,
    val isActive: Boolean = true
)

data class Invoice(
    val id: String,
    val invoiceNumber: String,
    val subscriberId: String,
    val subscriberName: String,
    val meterNumber: String,
    val billingMonth: String,
    val previousReading: Int,
    val currentReading: Int,
    val consumedUnits: Int,
    val unitPriceSnapshot: Double,
    val monthlySubscriptionSnapshot: Double,
    val totalAmount: Double,
    val paidAmount: Double,
    val status: InvoiceStatus,
    val issuedAt: String,
    val referenceId: String,
    val syncStatus: SyncStatus
)

data class PaymentReceipt(
    val id: String,
    val receiptNumber: String,
    val invoiceId: String,
    val invoiceNumber: String,
    val subscriberId: String,
    val subscriberName: String,
    val amount: Double,
    val paymentMethod: PaymentMethod,
    val collectedByName: String,
    val collectedAt: String,
    val referenceId: String,
    val syncStatus: SyncStatus
)

data class ProjectRegulationItem(
    val id: String,
    val order: Int,
    val title: String,
    val description: String
)

data class PumpScheduleItem(
    val id: String,
    val sector: String,
    val days: String,
    val hours: String,
    val notes: String = ""
)

sealed interface AuthSession {
    data class StaffSession(val staff: StaffUser) : AuthSession
    data class SubscriberSession(val subscriber: Subscriber) : AuthSession
}
