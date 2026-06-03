package com.company.phoneinstallment.api

import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path

interface DeviceApi {
    @POST("devices/{id}/register-token")
    suspend fun registerToken(
        @Path("id") deviceId: String,
        @Body request: RegisterTokenRequest
    ): RegisterTokenResponse

    @POST("devices/{id}/heartbeat")
    suspend fun heartbeat(@Path("id") deviceId: String): HeartbeatResponse

    @GET("devices/{id}/status")
    suspend fun status(@Path("id") deviceId: String): DeviceStatusResponse

    @GET("devices/{id}/commands")
    suspend fun commands(@Path("id") deviceId: String): List<LockCommand>

    @POST("devices/{id}/commands/{commandId}/acknowledge")
    suspend fun acknowledgeCommand(
        @Path("id") deviceId: String,
        @Path("commandId") commandId: String,
        @Body request: AcknowledgeCommandRequest
    ): LockCommand
}
