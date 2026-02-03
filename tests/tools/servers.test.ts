import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { HetznerClient } from "../../src/client/hetzner.ts";
import { ServerListResponseSchema } from "../../src/schemas/server.ts";
import { mockAction, mockServer } from "../mocks/responses.ts";

describe("Server Tools Integration", () => {
	let hetzner: HetznerClient;
	let originalFetch: typeof globalThis.fetch;

	beforeEach(() => {
		originalFetch = globalThis.fetch;
		hetzner = new HetznerClient("test-token");
	});

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	test("can list servers via client", async () => {
		globalThis.fetch = mock(() =>
			Promise.resolve(new Response(JSON.stringify({ servers: [mockServer] }), { status: 200 })),
		);

		const result = await hetzner.get("/servers", ServerListResponseSchema);

		expect(result.servers).toHaveLength(1);
		expect(result.servers[0]?.name).toBe("my-server");
		expect(result.servers[0]?.status).toBe("running");
	});

	test("can get server details via client", async () => {
		globalThis.fetch = mock(() =>
			Promise.resolve(new Response(JSON.stringify({ server: mockServer }), { status: 200 })),
		);

		const result = await hetzner.get("/servers/123456");

		expect(result.server.id).toBe(123456);
		expect(result.server.name).toBe("my-server");
	});

	test("can create server via client", async () => {
		globalThis.fetch = mock(() =>
			Promise.resolve(
				new Response(
					JSON.stringify({
						server: mockServer,
						action: mockAction,
						root_password: "secret123",
						next_actions: [],
					}),
					{ status: 200 },
				),
			),
		);

		const result = await hetzner.post("/servers", {
			name: "my-server",
			server_type: "cx22",
			image: "ubuntu-24.04",
		});

		expect(result.server.name).toBe("my-server");
		expect(result.root_password).toBe("secret123");
	});

	test("can trigger power on action via client", async () => {
		globalThis.fetch = mock(() =>
			Promise.resolve(
				new Response(JSON.stringify({ action: { ...mockAction, command: "start_server" } }), {
					status: 200,
				}),
			),
		);

		const result = await hetzner.post("/servers/123456/actions/poweron", {});

		expect(result.action.command).toBe("start_server");
	});

	test("can trigger reboot action via client", async () => {
		globalThis.fetch = mock(() =>
			Promise.resolve(
				new Response(JSON.stringify({ action: { ...mockAction, command: "reboot_server" } }), {
					status: 200,
				}),
			),
		);

		const result = await hetzner.post("/servers/123456/actions/reboot", {});

		expect(result.action.command).toBe("reboot_server");
	});

	test("can delete server via client", async () => {
		globalThis.fetch = mock(() =>
			Promise.resolve(
				new Response(JSON.stringify({ action: { ...mockAction, command: "delete_server" } }), {
					status: 200,
				}),
			),
		);

		const result = await hetzner.delete("/servers/123456");

		expect(result.action.command).toBe("delete_server");
	});
});
