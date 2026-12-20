import { realIp } from "./real-ip-throttler.guard.js";

describe("realIp", () => {
  it("pakai IP asli dari Cloudflare kalau ada", () => {
    expect(
      realIp({
        headers: { "cf-connecting-ip": "203.0.113.7" },
        ip: "172.18.0.5",
      }),
    ).toBe("203.0.113.7");
  });

  it("tanpa Cloudflare pakai IP biasa", () => {
    expect(realIp({ headers: {}, ip: "127.0.0.1" })).toBe("127.0.0.1");
  });
});
