// mode demo cuma nyala kalau DEMO_MODE=true di env (.env.demo)
export const DEMO_USERNAME = "demo";
export const DEMO_PASSWORD = "demo123";

export function isDemoMode() {
  return process.env.DEMO_MODE === "true";
}
