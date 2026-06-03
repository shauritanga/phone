package com.company.phoneinstallment.ui

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.lifecycle.lifecycleScope
import com.company.phoneinstallment.PolicyController
import com.company.phoneinstallment.R
import com.company.phoneinstallment.data.DeviceState
import com.company.phoneinstallment.sync.SyncCoordinator
import kotlinx.coroutines.launch
import java.text.DateFormat
import java.util.Date

class MainActivity : ComponentActivity() {
    private lateinit var state: DeviceState

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        state = DeviceState(this)
        if (!state.isEnrolled) {
            startActivity(Intent(this, EnrollmentActivity::class.java))
            finish()
            return
        }
        PolicyController(this).exitLockTask(this)
        render()
    }

    override fun onResume() {
        super.onResume()
        lifecycleScope.launch {
            runCatching { SyncCoordinator.syncNow(this@MainActivity) }
        }
    }

    private fun render() {
        val container = baseContainer(this)
        container.addView(heading(this, getString(R.string.company_name)))
        container.addView(body(this, "This phone is enrolled and currently ${state.latestLockStatus.lowercase()} for payment access."))
        container.addView(body(this, "Device ID: ${state.deviceId}"))
        val lastSync = if (state.lastSyncTime > 0) {
            DateFormat.getDateTimeInstance().format(Date(state.lastSyncTime))
        } else {
            "Not synced yet"
        }
        container.addView(body(this, "Last sync: $lastSync"))
        val refresh = primaryButton(this, "Refresh payment status")
        container.addView(refresh)
        setContentView(container)
        refresh.setOnClickListener {
            lifecycleScope.launch {
                runCatching { SyncCoordinator.syncNow(this@MainActivity) }
                    .onFailure { Toast.makeText(this@MainActivity, "Sync failed: ${it.message}", Toast.LENGTH_LONG).show() }
                render()
            }
        }
    }
}
