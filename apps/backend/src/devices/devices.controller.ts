import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Public } from "../common/decorators/public.decorator";
import { PaginationDto } from "../common/dto/pagination.dto";
import { DeviceTokenGuard } from "../common/guards/device-token.guard";
import { JwtUser } from "../common/types/jwt-user.type";
import { CreateDeviceDto } from "./dto/create-device.dto";
import { RegisterTokenDto } from "./dto/register-token.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { DevicesService } from "./devices.service";

@ApiTags("devices")
@ApiBearerAuth()
@Controller("devices")
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  create(@Body() dto: CreateDeviceDto, @CurrentUser() user: JwtUser) {
    return this.devicesService.create(dto, user.sub);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.devicesService.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.devicesService.findOne(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateDeviceDto, @CurrentUser() user: JwtUser) {
    return this.devicesService.update(id, dto, user.sub);
  }

  @Public()
  @Post(":id/register-token")
  registerToken(@Param("id") id: string, @Body() dto: RegisterTokenDto) {
    return this.devicesService.registerToken(id, dto);
  }

  @Public()
  @UseGuards(DeviceTokenGuard)
  @Post(":id/heartbeat")
  heartbeat(@Param("id") id: string) {
    return this.devicesService.heartbeat(id);
  }

  @Public()
  @UseGuards(DeviceTokenGuard)
  @Get(":id/status")
  status(@Param("id") id: string) {
    return this.devicesService.status(id);
  }
}
