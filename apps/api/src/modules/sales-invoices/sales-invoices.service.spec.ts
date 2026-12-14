import { Test, TestingModule } from "@nestjs/testing";
import { SalesInvoicesService } from "./sales-invoices.service.js";

describe("SalesInvoicesService", () => {
  let service: SalesInvoicesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SalesInvoicesService],
    }).compile();

    service = module.get<SalesInvoicesService>(SalesInvoicesService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
