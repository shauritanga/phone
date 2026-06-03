package com.company.phoneinstallment.sync

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters

class HeartbeatWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result = runCatching {
        SyncCoordinator.heartbeat(applicationContext)
    }.fold(
        onSuccess = { Result.success() },
        onFailure = { Result.retry() }
    )
}
