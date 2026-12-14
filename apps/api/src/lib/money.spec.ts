import { BadRequestException } from "@nestjs/common";
import { assertAmountFits, MAX_AMOUNT } from "./money.js";

describe("assertAmountFits", () => {
  it("lolos kalau pas di batas", () => {
    expect(() => assertAmountFits(MAX_AMOUNT)).not.toThrow();
  });

  it("lempar BadRequestException kalau lewat batas", () => {
    expect(() => assertAmountFits(MAX_AMOUNT + 1, "Total PO")).toThrow(
      new BadRequestException("Total PO terlalu besar (maks Rp2.147.483.647)"),
    );
  });
});
