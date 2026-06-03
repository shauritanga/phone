package com.company.phoneinstallment.ui

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.lifecycle.lifecycleScope
import com.company.phoneinstallment.PhoneInstallmentApp
import com.company.phoneinstallment.PolicyController
import com.company.phoneinstallment.R
import com.company.phoneinstallment.api.ApiClient
import com.company.phoneinstallment.api.RegisterTokenRequest
import com.company.phoneinstallment.data.DeviceState
import kotlinx.coroutines.launch

class EnrollmentActivity : ComponentActivity() {
    private lateinit var state: DeviceState

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        state = DeviceState(this)
        if (state.isEnrolled) {
            startActivity(Intent(this, MainActivity::class.java))
            finish()
            return
        }

        val policy = PolicyController(this)
        val container = baseContainer(this)
        container.addView(heading(this, getString(R.string.company_name)))
        container.addView(
            body(
                this,
                if (policy.isDeviceOwner) {
                    "Enroll this company-financed phone before customer handover."
                } else {
                    "Device Owner setup is required before enrollment. Provision this app as Device Owner, then reopen enrollment."
                }
            )
        )

        val backendUrl = field(this, "Backend URL, e.g. https://api.example.com/")
        val deviceId = field(this, "Device ID")
        val registrationToken = field(this, "Registration token")
        val enroll = primaryButton(this, "Enroll device").apply { isEnabled = policy.isDeviceOwner }
        container.addView(backendUrl)
        container.addView(deviceId)
        container.addView(registrationToken)
        container.addView(enroll)
        setContentView(container)

        enroll.setOnClickListener {
            state.backendBaseUrl = backendUrl.text.toString()
            state.deviceId = deviceId.text.toString()
            state.deviceToken = registrationToken.text.toString()
            if (state.backendBaseUrl.isBlank() || state.deviceId.isBlank() || state.deviceToken.isBlank()) {
                Toast.makeText(this, "Backend URL, device ID, and token are required.", Toast.LENGTH_LONG).show()
                return@setOnClickListener
            }
            lifecycleScope.launch {
                runCatching {
                    ApiClient.create(this@EnrollmentActivity)
                        .registerToken(state.deviceId, RegisterTokenRequest(deviceToken = state.deviceToken))
                }.onSuccess { response ->
                    state.isEnrolled = response.enrollmentStatus == "ENROLLED"
                    state.latestLockStatus = response.lockStatus
                    policy.configureKioskPolicy()
                    PhoneInstallmentApp.scheduleBackgroundSync(application)
                    startActivity(Intent(this@EnrollmentActivity, MainActivity::class.java))
                    finish()
                }.onFailure {
                    Toast.makeText(this@EnrollmentActivity, "Enrollment failed: ${it.message}", Toast.LENGTH_LONG).show()
                }
            }
        }
    }
}
