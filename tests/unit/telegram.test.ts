import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { displayTelegramUser, escapeHtml, verifyInitData } from "@/lib/telegram";

const TOKEN = "123456:TEST-TOKEN";

function sign(fields: Record<string, string>, token = TOKEN) {
  const dcs = Object.keys(fields)
    .sort()
    .map((k) => `${k}=${fields[k]}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  const hash = createHmac("sha256", secret).update(dcs).digest("hex");
  return new URLSearchParams({ ...fields, hash }).toString();
}

const now = 1_800_000_000;
const user = JSON.stringify({ id: 42, first_name: "Азиз", username: "aziz_dent" });

describe("verifyInitData", () => {
  it("accepts a correctly signed payload", () => {
    const data = sign({ auth_date: String(now - 60), query_id: "AAE", user });
    expect(verifyInitData(data, TOKEN, 86400, now)).toEqual({
      id: 42,
      first_name: "Азиз",
      username: "aziz_dent",
    });
  });
  it("rejects a tampered payload", () => {
    const data = sign({ auth_date: String(now - 60), user }).replace("42", "43");
    expect(verifyInitData(data, TOKEN, 86400, now)).toBeNull();
  });
  it("rejects a payload signed with another bot token", () => {
    const data = sign({ auth_date: String(now - 60), user }, "999:OTHER");
    expect(verifyInitData(data, TOKEN, 86400, now)).toBeNull();
  });
  it("rejects stale auth_date", () => {
    const data = sign({ auth_date: String(now - 90_000), user });
    expect(verifyInitData(data, TOKEN, 86400, now)).toBeNull();
  });
  it("rejects garbage", () => {
    expect(verifyInitData("hash=zz", TOKEN)).toBeNull();
    expect(verifyInitData("", TOKEN)).toBeNull();
  });
});

describe("helpers", () => {
  it("formats users", () => {
    expect(displayTelegramUser({ id: 1, first_name: "Азиз", username: "aziz" })).toBe("@aziz (Азиз)");
    expect(displayTelegramUser({ id: 7 })).toBe("id 7");
  });
  it("escapes HTML", () => {
    expect(escapeHtml("<b>a & b</b>")).toBe("&lt;b&gt;a &amp; b&lt;/b&gt;");
  });
});
