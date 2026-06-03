package com.company.phoneinstallment

import android.app.Activity
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.os.Build
import com.company.phoneinstallment.admin.DeviceAdmin

class PolicyController(private val context: Context) {
    private val devicePolicyManager =
        context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
    private val adminComponent = ComponentName(context, DeviceAdmin::class.java)

    val isDeviceOwner: Boolean
        get() = devicePolicyManager.isDeviceOwnerApp(context.packageName)

    fun configureKioskPolicy() {
        if (!isDeviceOwner) return
        devicePolicyManager.setLockTaskPackages(adminComponent, arrayOf(context.packageName))
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            devicePolicyManager.setLockTaskFeatures(adminComponent, DevicePolicyManager.LOCK_TASK_FEATURE_NONE)
        }
    }

    fun enterLockTask(activity: Activity): Boolean {
        if (!isDeviceOwner) return false
        configureKioskPolicy()
        return runCatching {
            activity.startLockTask()
            true
        }.getOrDefault(false)
    }

    fun exitLockTask(activity: Activity): Boolean {
        if (!isDeviceOwner) return false
        return runCatching {
            activity.stopLockTask()
            true
        }.getOrDefault(false)
    }
}
