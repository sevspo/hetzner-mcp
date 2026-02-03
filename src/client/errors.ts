export class HetznerApiError extends Error {
	constructor(
		message: string,
		public statusCode: number,
		public code?: string,
	) {
		super(message);
		this.name = "HetznerApiError";
	}
}

export class HetznerRateLimitError extends HetznerApiError {
	constructor(
		message: string,
		public retryAfter?: number,
	) {
		super(message, 429, "rate_limit_exceeded");
		this.name = "HetznerRateLimitError";
	}
}

export class HetznerAuthError extends HetznerApiError {
	constructor(message = "Invalid or missing API token") {
		super(message, 401, "unauthorized");
		this.name = "HetznerAuthError";
	}
}

export class HetznerNotFoundError extends HetznerApiError {
	constructor(resource: string, id: string | number) {
		super(`${resource} with ID ${id} not found`, 404, "not_found");
		this.name = "HetznerNotFoundError";
	}
}
