import type { z } from "zod";
import {
	HetznerApiError,
	HetznerAuthError,
	HetznerNotFoundError,
	HetznerRateLimitError,
} from "./errors.ts";

interface HetznerErrorResponse {
	error: {
		code: string;
		message: string;
	};
}

export function log(
	level: "debug" | "info" | "warn" | "error",
	message: string,
	data?: unknown,
): void {
	const logEntry = {
		level,
		message,
		timestamp: new Date().toISOString(),
		...(data !== undefined && { data }),
	};
	console.error(JSON.stringify(logEntry));
}

export class HetznerClient {
	private baseUrl = "https://api.hetzner.cloud/v1";

	constructor(private apiToken: string) {
		if (!apiToken) {
			throw new HetznerAuthError("HETZNER_API_TOKEN is required");
		}
	}

	async request<T>(
		method: string,
		path: string,
		body?: unknown,
		schema?: z.ZodType<T>,
	): Promise<T> {
		const url = `${this.baseUrl}${path}`;
		log("debug", `${method} ${path}`);

		const response = await fetch(url, {
			method,
			headers: {
				Authorization: `Bearer ${this.apiToken}`,
				"Content-Type": "application/json",
			},
			body: body ? JSON.stringify(body) : undefined,
		});

		if (!response.ok) {
			await this.handleError(response);
		}

		if (response.status === 204) {
			return undefined as T;
		}

		const data = await response.json();

		if (schema) {
			return schema.parse(data);
		}

		return data as T;
	}

	private async handleError(response: Response): Promise<never> {
		let errorData: HetznerErrorResponse | undefined;

		try {
			errorData = (await response.json()) as HetznerErrorResponse;
		} catch {
			// Response might not be JSON
		}

		const message = errorData?.error?.message ?? `HTTP ${response.status}`;
		const code = errorData?.error?.code;

		switch (response.status) {
			case 401:
				throw new HetznerAuthError(message);
			case 404:
				throw new HetznerNotFoundError("Resource", "unknown");
			case 429: {
				const retryAfter = response.headers.get("Retry-After");
				throw new HetznerRateLimitError(
					message,
					retryAfter ? Number.parseInt(retryAfter, 10) : undefined,
				);
			}
			default:
				throw new HetznerApiError(message, response.status, code);
		}
	}

	async get<T>(path: string, schema?: z.ZodType<T>): Promise<T> {
		return this.request("GET", path, undefined, schema);
	}

	async post<T>(path: string, body?: unknown, schema?: z.ZodType<T>): Promise<T> {
		return this.request("POST", path, body, schema);
	}

	async put<T>(path: string, body?: unknown, schema?: z.ZodType<T>): Promise<T> {
		return this.request("PUT", path, body, schema);
	}

	async delete<T>(path: string, schema?: z.ZodType<T>): Promise<T> {
		return this.request("DELETE", path, undefined, schema);
	}
}
