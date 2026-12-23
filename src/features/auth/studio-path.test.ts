import { afterEach, expect, it, vi } from "vitest";
import { isStudioPath } from "./studio-path";

const example = "/estudio/" + "a".repeat(32);
afterEach(() => vi.unstubAllEnvs());

it("keeps the panel unavailable if the environment is not configured", () => {
  for (const value of [undefined, "", "/admin", "/estudio/test", example + "/extra", "https://example.com" + example]) {
    vi.stubEnv("LUUM_ADMIN_PATH", value);
    expect(isStudioPath(value ?? null)).toBe(false);
    expect(isStudioPath(example)).toBe(false);
  }
});

it("matches the current path exactly and rejects previous addresses after rotation", () => {
  vi.stubEnv("LUUM_ADMIN_PATH", example);
  expect(isStudioPath(example)).toBe(true);
  for (const path of [null, "/admin", example + "/extra", example.toUpperCase()]) expect(isStudioPath(path)).toBe(false);
  vi.stubEnv("LUUM_ADMIN_PATH", "/estudio/" + "b".repeat(32));
  expect(isStudioPath(example)).toBe(false);
});
