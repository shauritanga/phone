package com.company.phoneinstallment

import android.app.Application
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import com.company.phoneinstallment.data.DeviceState
import com.company.phoneinstallment.sync.HeartbeatWorker
import com.company.phoneinstallment.sync.StatusSyncWorker
import java.util.concurrent.TimeUnit

class PhoneInstallmentApp : Application() {
    override fun onCreate() {
        super.onCreate()
        if (DeviceState(this).isEnrolled) {
            scheduleBackgroundSync(this)
        }
    }

    companion object {
        fun scheduleBackgroundSync(application: Application) {
            val workManager = WorkManager.getInstance(application)
            workManager.enqueueUniquePeriodicWork(
                "heartbeat",
                ExistingPeriodicWorkPolicy.UPDATE,
                PeriodicWorkRequestBuilder<HeartbeatWorker>(30, TimeUnit.MINUTES).build()
            )
            workManager.enqueueUniquePeriodicWork(
                "status-sync",
                ExistingPeriodicWorkPolicy.UPDATE,
                PeriodicWorkRequestBuilder<StatusSyncWorker>(15, TimeUnit.MINUTES).build()
            )
        }
    }
}
