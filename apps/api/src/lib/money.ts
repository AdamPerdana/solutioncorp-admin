import { BadRequestException } from "@nestjs/common";

// batas INT
export const MAX_AMOUNT = 2_147_483_647;

export function assertAmountFits(amount: number, label = "Total nota") {
  if (amount > MAX_AMOUNT) {
    throw new BadRequestException(
      `${label} terlalu besar (maks Rp2.147.483.647)`,
    );
  }
}
