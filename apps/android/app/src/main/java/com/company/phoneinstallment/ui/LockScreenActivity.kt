package com.company.phoneinstallment.ui

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.lifecycle.lifecycleScope
import com.company.phoneinstallment.PolicyController
import com.company.phoneinstallment.R
import com.company.phoneinstallment.api.AcknowledgeCommandRequest
import com.company.phoneinstallment.api.ApiClient
import com.company.phoneinstallment.data.DeviceState
import com.company.phoneinstallment.sync.SyncCoordinator
import kotlinx.coroutines.launch

class LockScreenActivity : ComponentActivity() {
    private lateinit var state: DeviceState
    private lateinit var policy: PolicyController

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        state = DeviceState(this)
        policy = PolicyController(this)
        render()
    }

    override fun onResume() {
        super.onResume()
        if (state.latestLockStatus == "LOCKED" || intent.getStringExtra(EXTRA_STATUS) == "LOCKED") {
            policy.enterLockTask(this)
            acknowledgeLockIfNeeded()
        }
    }

    private fun render() {
        val overdue = intent.getStringExtra(EXTRA_OVERDUE_AMOUNT) ?: "0.00"
        val due = intent.getStringExtra(EXTRA_NEXT_DUE_DATE) ?: "No upcoming due date"
        val support = getString(R.string.support_contact)
        val container = baseContainer(this)
        container.addView(heading(this, getString(R.string.company_name)))
        container.addView(body(this, "Payment access is paused because this account is overdue."))
        container.addView(body(this, "Overdue amount: $overdue"))
        container.addView(body(this, "Next due date: $due"))
        container.addView(body(this, "Support: $support"))
        val retry = primaryButton(this, "Retry payment status")
        val callSupport = primaryButton(this, "Call support")
        container.addView(retry)
        container.addView(callSupport)
        val emergency = getString(R.string.emergency_contact)
        if (emergency.isNotBlank()) {
            val callEmergency = primaryButton(this, "Emergency call")
            container.addView(callEmergency)
            callEmergency.setOnClickListener { dial(emergency) }
        }
        setContentView(container)

        retry.setOnClickListener {
            lifecycleScope.launch {
                runCatching { SyncCoordinator.syncNow(this@LockScreenActivity) }
                    .onFailure { Toast.makeText(this@LockScreenActivity, "Status check failed: ${it.message}", Toast.LENGTH_LONG).show() }
            }
        }
        callSupport.setOnClickListener { dial(support) }
    }

    private fun acknowledgeLockIfNeeded() {
        val commandId = intent.getStringExtra(EXTRA_ACK_COMMAND_ID).orEmpty()
        if (commandId.isBlank() || state.latestCommandId == commandId) return
        lifecycleScope.launch {
            runCatching {
                ApiClient.create(this@LockScreenActivity).acknowledgeCommand(
                    state.deviceId,
                    commandId,
                    AcknowledgeCommandRequest("ACKNOWLEDGED", "Lock screen active")
                )
            }.onSuccess {
                state.latestCommandId = commandId
            }
        }
    }

    private fun dial(phoneNumber: String) {
        startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:$phoneNumber")))
    }

    companion object {
        const val EXTRA_STATUS = "status"
        const val EXTRA_CUSTOMER_STATUS = "customerStatus"
        const val EXTRA_OVERDUE_AMOUNT = "overdueAmount"
        const val EXTRA_NEXT_DUE_DATE = "nextDueDate"
        const val EXTRA_ACK_COMMAND_ID = "ackCommandId"
    }
}
