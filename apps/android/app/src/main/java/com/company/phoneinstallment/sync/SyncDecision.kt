package com.company.phoneinstallment.sync

import com.company.phoneinstallment.api.DeviceStatusResponse
import com.company.phoneinstallment.api.LockCommand

enum class LockAction {
    SHOW_LOCK,
    EXIT_LOCK,
    NO_CHANGE
}

data class CommandAck(
    val commandId: String,
    val message: String
)

data class SyncDecision(
    val action: LockAction,
    val ack: CommandAck?
)

object SyncDecisionEngine {
    fun decide(status: DeviceStatusResponse, commands: List<LockCommand>, currentCommandId: String): SyncDecision {
        val pending = commands
            .filter { it.status == "PENDING" || it.status == "SENT" }
            .maxByOrNull { it.createdAt ?: "" }
        val action = when (status.lockStatus) {
            "LOCKED" -> LockAction.SHOW_LOCK
            "UNLOCKED" -> LockAction.EXIT_LOCK
            else -> LockAction.NO_CHANGE
        }
        val ack = when {
            pending == null -> null
            pending.id == currentCommandId -> null
            pending.command == "LOCK" && action == LockAction.SHOW_LOCK -> CommandAck(pending.id, "Lock screen active")
            pending.command == "UNLOCK" && action == LockAction.EXIT_LOCK -> CommandAck(pending.id, "Lock task exited")
            else -> null
        }
        return SyncDecision(action, ack)
    }
}
