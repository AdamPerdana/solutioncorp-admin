import { Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";

//limitnya pake IP asli dari header Cloudflare
@Injectable()
export class RealIpThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, any>): Promise<string> {
    return Promise.resolve(realIp(req));
  }
}

export function realIp(req: {
  headers?: Record<string, string | string[] | undefined>;
  ip?: string;
}) {
  const cfIp = req.headers?.["cf-connecting-ip"];
  if (typeof cfIp === "string" && cfIp) return cfIp;
  return req.ip ?? "unknown";
}
