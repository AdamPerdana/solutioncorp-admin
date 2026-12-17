import { daysBetween, todayInJakarta } from "./dates.js";

describe("todayInJakarta", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("jam 23:30 UTC sudah besoknya di WIB", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-16T23:30:00Z"));

    expect(todayInJakarta()).toEqual(new Date("2026-12-17"));
  });
});

describe("daysBetween", () => {
  it("hitung selisih hari", () => {
    expect(daysBetween(new Date("2026-12-12"), new Date("2026-12-16"))).toBe(4);
    expect(daysBetween(new Date("2026-12-16"), new Date("2026-12-16"))).toBe(0);
    expect(daysBetween(new Date("2026-12-20"), new Date("2026-12-16"))).toBe(
      -4,
    );
  });
});
