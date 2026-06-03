package com.company.phoneinstallment.sync

import android.content.Context
import android.content.Intent
import com.company.phoneinstallment.api.AcknowledgeCommandRequest
import com.company.phoneinstallment.api.ApiClient
import com.company.phoneinstallment.data.DeviceState
import com.company.phoneinstallment.ui.LockScreenActivity
import com.company.phoneinstallment.ui.MainActivity

object SyncCoordinator {
    suspend fun heartbeat(context: Context) {
        val state = DeviceState(context)
        if (!state.isEnrolled || state.backendBaseUrl.isBlank() || state.deviceId.isBlank()) return
        val response = ApiClient.create(context).heartbeat(state.deviceId)
        state.latestLockStatus = response.lockStatus
        state.lastSyncTime = System.currentTimeMillis()
    }

    suspend fun syncNow(context: Context) {
        val state = DeviceState(context)
        if (!state.isEnrolled || state.backendBaseUrl.isBlank() || state.deviceId.isBlank()) return
        val api = ApiClient.create(context)
        val status = api.status(state.deviceId)
        val commands = api.commands(state.deviceId)
        val decision = SyncDecisionEngine.decide(status, commands, state.latestCommandId)
        state.latestLockStatus = status.lockStatus
        state.lastSyncTime = System.currentTimeMillis()

        when (decision.action) {
            LockAction.SHOW_LOCK -> context.startActivity(
                Intent(context, LockScreenActivity::class.java)
                    .putExtra(LockScreenActivity.EXTRA_STATUS, status.lockStatus)
                    .putExtra(LockScreenActivity.EXTRA_CUSTOMER_STATUS, status.customerStatus)
                    .putExtra(LockScreenActivity.EXTRA_OVERDUE_AMOUNT, status.overdueAmount)
                    .putExtra(LockScreenActivity.EXTRA_NEXT_DUE_DATE, status.nextDueDate)
                    .putExtra(LockScreenActivity.EXTRA_ACK_COMMAND_ID, decision.ack?.commandId)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            )
            LockAction.EXIT_LOCK -> context.startActivity(
                Intent(context, MainActivity::class.java)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            )
            LockAction.NO_CHANGE -> Unit
        }

        decision.ack?.takeIf { decision.action != LockAction.SHOW_LOCK }?.let {
            api.acknowledgeCommand(
                state.deviceId,
                it.commandId,
                AcknowledgeCommandRequest(status = "ACKNOWLEDGED", message = it.message)
            )
            state.latestCommandId = it.commandId
        }
    }
}
