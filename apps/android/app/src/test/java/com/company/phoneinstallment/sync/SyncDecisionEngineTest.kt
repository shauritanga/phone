package com.company.phoneinstallment.sync

import com.company.phoneinstallment.api.DeviceStatusResponse
import com.company.phoneinstallment.api.LockCommand
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class SyncDecisionEngineTest {
    @Test
    fun lockedStatusShowsLockAndAcknowledgesPendingLockCommand() {
        val decision = SyncDecisionEngine.decide(
            status = status("LOCKED"),
            commands = listOf(command("command-1", "LOCK")),
            currentCommandId = ""
        )

        assertEquals(LockAction.SHOW_LOCK, decision.action)
        assertEquals("command-1", decision.ack?.commandId)
    }

    @Test
    fun unlockedStatusExitsLockAndAcknowledgesUnlockCommand() {
        val decision = SyncDecisionEngine.decide(
            status = status("UNLOCKED"),
            commands = listOf(command("command-2", "UNLOCK")),
            currentCommandId = ""
        )

        assertEquals(LockAction.EXIT_LOCK, decision.action)
        assertEquals("command-2", decision.ack?.commandId)
    }

    @Test
    fun alreadyAcknowledgedLocalCommandIsNotRepeated() {
        val decision = SyncDecisionEngine.decide(
            status = status("LOCKED"),
            commands = listOf(command("command-1", "LOCK")),
            currentCommandId = "command-1"
        )

        assertEquals(LockAction.SHOW_LOCK, decision.action)
        assertNull(decision.ack)
    }

    private fun status(lockStatus: String) = DeviceStatusResponse(
        customerStatus = "OVERDUE",
        lockStatus = lockStatus,
        overdueAmount = "42.00",
        nextDueDate = null
    )

    private fun command(id: String, command: String) = LockCommand(
        id = id,
        command = command,
        reason = "test",
        status = "PENDING",
        createdAt = "2026-01-01T00:00:00.000Z"
    )
}
