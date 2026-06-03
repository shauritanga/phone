package com.company.phoneinstallment.api

import com.squareup.moshi.JsonClass

@JsonClass(generateAdapter = true)
data class RegisterTokenRequest(
    val deviceToken: String,
    val fcmToken: String? = null
)

@JsonClass(generateAdapter = true)
data class RegisterTokenResponse(
    val id: String,
    val enrollmentStatus: String,
    val lockStatus: String
)

@JsonClass(generateAdapter = true)
data class HeartbeatResponse(
    val id: String,
    val lastSeenAt: String?,
    val lockStatus: String
)

@JsonClass(generateAdapter = true)
data class DeviceStatusResponse(
    val customerStatus: String,
    val lockStatus: String,
    val overdueAmount: String,
    val nextDueDate: String?,
    val latestCommand: LockCommand? = null
)

@JsonClass(generateAdapter = true)
data class LockCommand(
    val id: String,
    val command: String,
    val reason: String,
    val status: String,
    val createdAt: String? = null
)

@JsonClass(generateAdapter = true)
data class AcknowledgeCommandRequest(
    val status: String,
    val message: String? = null
)
