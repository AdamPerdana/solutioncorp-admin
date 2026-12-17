import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { DeliveriesService } from "./deliveries.service.js";
import {
  DeliveriesCountDto,
  DeliveriesResponseDto,
} from "./dto/deliveries-response.dto.js";

@Controller("deliveries")
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Get()
  @ApiOkResponse({ type: DeliveriesResponseDto })
  findAll(): Promise<DeliveriesResponseDto> {
    return this.deliveriesService.findAll();
  }

  // badge sidebar: telat + hari ini
  @Get("count")
  @ApiOkResponse({ type: DeliveriesCountDto })
  count(): Promise<DeliveriesCountDto> {
    return this.deliveriesService.count();
  }
}
