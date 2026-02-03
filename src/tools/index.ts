import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { HetznerClient } from "../client/hetzner.ts";
import { registerActionTools } from "./actions.ts";
import { registerFirewallTools } from "./firewalls.ts";
import { registerFloatingIPTools } from "./floating-ips.ts";
import { registerImageTools } from "./images.ts";
import { registerNetworkTools } from "./networks.ts";
import { registerServerTools } from "./servers.ts";
import { registerSSHKeyTools } from "./ssh-keys.ts";
import { registerVolumeTools } from "./volumes.ts";

export function registerTools(server: McpServer, hetzner: HetznerClient): void {
	registerServerTools(server, hetzner);
	registerVolumeTools(server, hetzner);
	registerNetworkTools(server, hetzner);
	registerFirewallTools(server, hetzner);
	registerSSHKeyTools(server, hetzner);
	registerFloatingIPTools(server, hetzner);
	registerImageTools(server, hetzner);
	registerActionTools(server, hetzner);
}
