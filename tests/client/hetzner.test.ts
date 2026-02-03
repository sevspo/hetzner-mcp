import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { z } from "zod";
import {
	HetznerApiError,
	HetznerAuthError,
	HetznerRateLimitError,
} from "../../src/client/errors.ts";
import { HetznerClient } from "../../src/client/hetzner.ts";

describe("HetznerClient", () => {
	let originalFetch: typeof globalThis.fetch;

	beforeEach(() => {
		originalFetch = globalThis.fetch;
	});

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	test("throws HetznerAuthError when no token provided", () => {
		expect(() => new HetznerClient("")).toThrow(HetznerAuthError);
	});

	test("creates client with valid token", () => {
		const client = new HetznerClient("test-token");
		expect(client).toBeDefined();
	});

	test("makes GET request with authorization header", async () => {
		const mockFetch = mock(() =>
			Promise.resolve(new Response(JSON.stringify({ data: "test" }), { status: 200 })),
		);
		globalThis.fetch = mockFetch;

		const client = new HetznerClient("test-token");
		await client.get("/test");

		expect(mockFetch).toHaveBeenCalledTimes(1);
		const [url, options] = mockFetch.mock.calls[0] as [string, RequestInit];
		expect(url).toBe("https://api.hetzner.cloud/v1/test");
		expect(options.headers).toEqual({
			Authorization: "Bearer test-token",
			"Content-Type": "application/json",
		});
	});

	test("makes POST request with body", async () => {
		const mockFetch = mock(() =>
			Promise.resolve(new Response(JSON.stringify({ data: "test" }), { status: 200 })),
		);
		globalThis.fetch = mockFetch;

		const client = new HetznerClient("test-token");
		await client.post("/test", { name: "test-server" });

		const [, options] = mockFetch.mock.calls[0] as [string, RequestInit];
		expect(options.method).toBe("POST");
		expect(options.body).toBe(JSON.stringify({ name: "test-server" }));
	});

	test("validates response with zod schema", async () => {
		const mockFetch = mock(() =>
			Promise.resolve(new Response(JSON.stringify({ name: "test", count: 42 }), { status: 200 })),
		);
		globalThis.fetch = mockFetch;

		const schema = z.object({
			name: z.string(),
			count: z.number(),
		});

		const client = new HetznerClient("test-token");
		const result = await client.get("/test", schema);

		expect(result).toEqual({ name: "test", count: 42 });
	});

	test("throws on schema validation failure", async () => {
		const mockFetch = mock(() =>
			Promise.resolve(new Response(JSON.stringify({ name: "test" }), { status: 200 })),
		);
		globalThis.fetch = mockFetch;

		const schema = z.object({
			name: z.string(),
			count: z.number(),
		});

		const client = new HetznerClient("test-token");
		await expect(client.get("/test", schema)).rejects.toThrow();
	});

	test("throws HetznerAuthError on 401", async () => {
		const mockFetch = mock(() =>
			Promise.resolve(
				new Response(
					JSON.stringify({ error: { code: "unauthorized", message: "Invalid token" } }),
					{ status: 401 },
				),
			),
		);
		globalThis.fetch = mockFetch;

		const client = new HetznerClient("test-token");
		await expect(client.get("/test")).rejects.toThrow(HetznerAuthError);
	});

	test("throws HetznerRateLimitError on 429", async () => {
		const mockFetch = mock(() =>
			Promise.resolve(
				new Response(
					JSON.stringify({ error: { code: "rate_limit_exceeded", message: "Too many requests" } }),
					{
						status: 429,
						headers: { "Retry-After": "60" },
					},
				),
			),
		);
		globalThis.fetch = mockFetch;

		const client = new HetznerClient("test-token");

		try {
			await client.get("/test");
			expect.fail("Should have thrown");
		} catch (error) {
			expect(error).toBeInstanceOf(HetznerRateLimitError);
			expect((error as HetznerRateLimitError).retryAfter).toBe(60);
		}
	});

	test("throws HetznerApiError on other errors", async () => {
		const mockFetch = mock(() =>
			Promise.resolve(
				new Response(
					JSON.stringify({ error: { code: "server_error", message: "Internal error" } }),
					{ status: 500 },
				),
			),
		);
		globalThis.fetch = mockFetch;

		const client = new HetznerClient("test-token");

		try {
			await client.get("/test");
			expect.fail("Should have thrown");
		} catch (error) {
			expect(error).toBeInstanceOf(HetznerApiError);
			expect((error as HetznerApiError).statusCode).toBe(500);
		}
	});

	test("handles 204 No Content response", async () => {
		const mockFetch = mock(() => Promise.resolve(new Response(null, { status: 204 })));
		globalThis.fetch = mockFetch;

		const client = new HetznerClient("test-token");
		const result = await client.delete("/test");

		expect(result).toBeUndefined();
	});
});
