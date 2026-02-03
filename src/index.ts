import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { HetznerAuthError } from "./client/errors.ts";
import { HetznerClient, log } from "./client/hetzner.ts";
import { registerResources } from "./resources/index.ts";
import { registerTools } from "./tools/index.ts";

const apiToken = process.env.HETZNER_API_TOKEN;

if (!apiToken) {
	log("error", "HETZNER_API_TOKEN environment variable is required");
	process.exit(1);
}

const server = new McpServer({
	name: "mcp-hetzner",
	version: "1.0.0",
});

let hetzner: HetznerClient;

try {
	hetzner = new HetznerClient(apiToken);
} catch (error) {
	if (error instanceof HetznerAuthError) {
		log("error", error.message);
		process.exit(1);
	}
	throw error;
}

registerTools(server, hetzner);
registerResources(server, hetzner);

const transport = new StdioServerTransport();
await server.connect(transport);

log("info", "MCP Hetzner server started");
