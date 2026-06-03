import { Injectable } from "@nestjs/common";

@Injectable()
export class NotificationsService {
  async sendDeviceCommand(deviceId: string, commandId: string) {
    return {
      queued: true,
      provider: "fcm-or-polling",
      deviceId,
      commandId
    };
  }
}
