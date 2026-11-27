import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    limit: vi.fn(),
    getTerminalAnswer: vi.fn(),
    createLead: vi.fn(),
    sendLeadNotification: vi.fn(),
}));

vi.mock("@upstash/ratelimit", () => ({
    Ratelimit: class {
        static slidingWindow = vi.fn();
        limit = mocks.limit;
    },
}));
vi.mock("@upstash/redis", () => ({ Redis: class {} }));
vi.mock("@/lib/ai-terminal/deepseekClient", () => ({
    getTerminalAnswer: mocks.getTerminalAnswer,
}));
vi.mock("@/lib/prisma", () => ({
    prisma: { lead: { create: mocks.createLead } },
}));
vi.mock("@/lib/leads/sendLeadNotification", () => ({
    sendLeadNotification: mocks.sendLeadNotification,
}));

const now = 1_800_000_000_000;
const allowed = {
    success: true, limit: 8, remaining: 7, reset: now + 12_001,
    pending: Promise.resolve(),
};
const denied = { ...allowed, success: false, remaining: 0 };
const timeout = {
    ...allowed, limit: 0, remaining: 0, reset: 0, reason: "timeout",
};
const answer = {
    answer: "Tell us about your project.", category: "contact", shouldLeadToContact: true,
};

function makeRequest(path: "terminal" | "leads") {
    return new NextRequest(`http://localhost/api/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(path === "terminal" ? { message: "I need a website." } : {
            name: "Test Visitor",
            email: "test@example.invalid",
            message: "I need a new website for my business.",
            serviceCode: "BUSINESS_WEBSITE",
            privacyAccepted: true,
        }),
    });
}

describe("Upstash rate-limit decisions", () => {
    beforeEach(() => {
        vi.resetModules();
        vi.resetAllMocks();
        vi.stubEnv("NODE_ENV", "production");
        vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example.invalid");
        vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
        vi.spyOn(Date, "now").mockReturnValue(now);
        vi.spyOn(console, "error").mockImplementation(() => {});
        mocks.getTerminalAnswer.mockResolvedValue(answer);
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.restoreAllMocks();
    });

    it("accepts a confirmed distributed allowance, including the last request", async () => {
        mocks.limit.mockResolvedValue({ ...allowed, remaining: 0 });
        const { POST } = await import("@/app/api/terminal/route");

        const response = await POST(makeRequest("terminal"));

        expect(response.status).toBe(200);
        expect(response.headers.get("x-ratelimit-remaining")).toBe("0");
        expect(response.headers.get("retry-after")).toBeNull();
        await expect(response.json()).resolves.toEqual(answer);
        expect(mocks.getTerminalAnswer).toHaveBeenCalledOnce();
    });

    it.each([denied, { ...denied, reason: "cacheBlock" }])(
        "preserves a confirmed quota denial as 429 for both routes",
        async (result) => {
            mocks.limit.mockResolvedValue(result);
            const { POST: terminal } = await import("@/app/api/terminal/route");
            const { POST: leads } = await import("@/app/api/leads/route");
            const lead = makeRequest("leads");

            for (const response of [await terminal(makeRequest("terminal")), await leads(lead)]) {
                expect(response.status).toBe(429);
                expect(response.headers.get("retry-after")).toBe("13");
                expect(response.headers.get("x-ratelimit-reset")).toBe(String(allowed.reset));
            }
            expect(lead.bodyUsed).toBe(false);
            expect(mocks.getTerminalAnswer).not.toHaveBeenCalled();
            expect(mocks.createLead).not.toHaveBeenCalled();
        },
    );

    it.each([
        ["timeout", () => mocks.limit.mockResolvedValue(timeout), 2],
        ["exception", () => mocks.limit.mockRejectedValue(new Error("Redis unavailable")), 2],
        ["missing result", () => mocks.limit.mockResolvedValue(undefined), 2],
        ["invalid fields", () => mocks.limit.mockResolvedValue({ ...allowed, reset: NaN }), 2],
        ["unknown decision", () => mocks.limit.mockResolvedValue({ ...allowed, reason: "unknown" }), 2],
        ["contradictory decision", () => mocks.limit.mockResolvedValue({ ...allowed, reason: "cacheBlock" }), 2],
        ["missing configuration", () => vi.stubEnv("UPSTASH_REDIS_REST_URL", undefined), 0],
    ] as const)("fails closed in production for %s", async (_case, setup, calls) => {
        setup();
        const { POST: terminal } = await import("@/app/api/terminal/route");
        const { POST: leads } = await import("@/app/api/leads/route");
        const lead = makeRequest("leads");
        const terminalResponse = await terminal(makeRequest("terminal"));
        const leadResponse = await leads(lead);

        for (const response of [terminalResponse, leadResponse]) {
            expect(response.status).toBe(503);
            expect(response.headers.get("retry-after")).toBe("60");
        }
        await expect(leadResponse.json()).resolves.toEqual({ ok: false, error: "service_unavailable" });
        expect(mocks.limit).toHaveBeenCalledTimes(calls);
        expect(lead.bodyUsed).toBe(false);
        expect(mocks.getTerminalAnswer).not.toHaveBeenCalled();
        expect(mocks.createLead).not.toHaveBeenCalled();
        expect(mocks.sendLeadNotification).not.toHaveBeenCalled();
    });

    it("uses the existing memory quota for a timeout outside production", async () => {
        vi.stubEnv("NODE_ENV", "development");
        mocks.limit.mockResolvedValue(timeout);
        const { checkRateLimit } = await import("@/lib/readLimit");

        for (let remaining = 7; remaining >= 0; remaining -= 1) {
            await expect(checkRateLimit("test-client")).resolves.toEqual({
                source: "memory-fallback", success: true, limit: 8, remaining, reset: now + 60_000,
            });
        }
        await expect(checkRateLimit("test-client")).resolves.toMatchObject({
            source: "memory-fallback", success: false, remaining: 0,
        });
    });
});
