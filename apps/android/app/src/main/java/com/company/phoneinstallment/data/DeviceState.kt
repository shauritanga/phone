package com.company.phoneinstallment.data

import android.content.Context

class DeviceState(context: Context) {
    private val prefs = context.getSharedPreferences("device-state", Context.MODE_PRIVATE)

    var backendBaseUrl: String
        get() = prefs.getString(KEY_BACKEND_BASE_URL, "") ?: ""
        set(value) {
            val normalized = value.trim()
            prefs.edit()
                .putString(KEY_BACKEND_BASE_URL, if (normalized.isBlank()) "" else normalized.trimEnd('/') + "/")
                .apply()
        }

    var deviceId: String
        get() = prefs.getString(KEY_DEVICE_ID, "") ?: ""
        set(value) = prefs.edit().putString(KEY_DEVICE_ID, value.trim()).apply()

    var deviceToken: String
        get() = prefs.getString(KEY_DEVICE_TOKEN, "") ?: ""
        set(value) = prefs.edit().putString(KEY_DEVICE_TOKEN, value.trim()).apply()

    var isEnrolled: Boolean
        get() = prefs.getBoolean(KEY_ENROLLED, false)
        set(value) = prefs.edit().putBoolean(KEY_ENROLLED, value).apply()

    var latestLockStatus: String
        get() = prefs.getString(KEY_LOCK_STATUS, "UNKNOWN") ?: "UNKNOWN"
        set(value) = prefs.edit().putString(KEY_LOCK_STATUS, value).apply()

    var latestCommandId: String
        get() = prefs.getString(KEY_COMMAND_ID, "") ?: ""
        set(value) = prefs.edit().putString(KEY_COMMAND_ID, value).apply()

    var lastSyncTime: Long
        get() = prefs.getLong(KEY_LAST_SYNC_TIME, 0L)
        set(value) = prefs.edit().putLong(KEY_LAST_SYNC_TIME, value).apply()

    companion object {
        private const val KEY_BACKEND_BASE_URL = "backendBaseUrl"
        private const val KEY_DEVICE_ID = "deviceId"
        private const val KEY_DEVICE_TOKEN = "deviceToken"
        private const val KEY_ENROLLED = "enrolled"
        private const val KEY_LOCK_STATUS = "lockStatus"
        private const val KEY_COMMAND_ID = "commandId"
        private const val KEY_LAST_SYNC_TIME = "lastSyncTime"
    }
}
