import { Test, TestingModule } from "@nestjs/testing";
import { AppController } from "./app.controller.js";

describe("AppController", () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get(AppController);
  });

  it("health balikin status ok", () => {
    expect(appController.health()).toEqual({ status: "ok" });
  });
});
