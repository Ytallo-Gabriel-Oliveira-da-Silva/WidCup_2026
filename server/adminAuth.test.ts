import { describe, expect, it, beforeEach } from "vitest";
import { getAdminKey, getClientIp, getSessionToken } from "./adminAuth";
import type { Request } from "express";

describe("Admin Key Configuration", () => {
  it("should have an ADMIN_KEY configured", () => {
    const key = getAdminKey();
    expect(key).toBeTruthy();
    expect(typeof key).toBe("string");
    expect(key.length).toBeGreaterThan(0);
  });

  it("should return the ADMIN_KEY from environment or fallback", () => {
    const key = getAdminKey();
    expect(key).toBeDefined();
    // Either from env or fallback - key must be a non-empty string
    expect(key.length).toBeGreaterThan(0);
  });
});

describe("getClientIp", () => {
  it("should extract IP from x-forwarded-for header", () => {
    const req = {
      headers: { "x-forwarded-for": "192.168.1.1, 10.0.0.1" },
      socket: { remoteAddress: "127.0.0.1" },
    } as unknown as Request;
    expect(getClientIp(req)).toBe("192.168.1.1");
  });

  it("should fall back to socket remoteAddress", () => {
    const req = {
      headers: {},
      socket: { remoteAddress: "10.0.0.5" },
    } as unknown as Request;
    expect(getClientIp(req)).toBe("10.0.0.5");
  });

  it("should return unknown if no IP available", () => {
    const req = {
      headers: {},
      socket: {},
    } as unknown as Request;
    expect(getClientIp(req)).toBe("unknown");
  });
});

describe("getSessionToken", () => {
  it("should extract token from cookie header", () => {
    const req = {
      headers: {
        cookie: "widcup_admin_session=test-token-123; other=value",
      },
    } as unknown as Request;
    expect(getSessionToken(req)).toBe("test-token-123");
  });

  it("should extract token from Authorization Bearer header", () => {
    const req = {
      headers: {
        authorization: "Bearer my-bearer-token",
        cookie: "",
      },
    } as unknown as Request;
    expect(getSessionToken(req)).toBe("my-bearer-token");
  });

  it("should return undefined if no token present", () => {
    const req = {
      headers: {
        cookie: "other=value",
      },
    } as unknown as Request;
    expect(getSessionToken(req)).toBeUndefined();
  });
});

describe("Admin Key validation logic", () => {
  it("should correctly identify valid admin key", () => {
    const key = getAdminKey();
    expect(key === process.env.ADMIN_KEY || key === "widcup-admin-2026").toBe(true);
  });

  it("should reject empty key", () => {
    const key = getAdminKey();
    expect("" === key).toBe(false);
  });
});
