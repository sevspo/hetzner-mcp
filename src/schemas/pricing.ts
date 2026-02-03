import { z } from "zod";

const PriceSchema = z.object({
	net: z.string(),
	gross: z.string(),
});

const PricePerGBSchema = z.object({
	price_per_gb: PriceSchema,
});

export const PricingSchema = z.object({
	currency: z.string(),
	vat_rate: z.string(),
	image: PricePerGBSchema,
	floating_ip: z.object({
		price_monthly: PriceSchema,
	}),
	floating_ips: z.array(
		z.object({
			type: z.string(),
			prices: z.array(
				z.object({
					location: z.string(),
					price_monthly: PriceSchema,
				}),
			),
		}),
	),
	primary_ips: z.array(
		z.object({
			type: z.string(),
			prices: z.array(
				z.object({
					location: z.string(),
					price_hourly: PriceSchema,
					price_monthly: PriceSchema,
				}),
			),
		}),
	),
	traffic: z.object({
		price_per_tb: PriceSchema,
	}),
	server_backup: z.object({
		percentage: z.string(),
	}),
	server_types: z.array(
		z.object({
			id: z.number(),
			name: z.string(),
			prices: z.array(
				z.object({
					location: z.string(),
					price_hourly: PriceSchema,
					price_monthly: PriceSchema,
					included_traffic: z.number(),
					price_per_tb_traffic: PriceSchema,
				}),
			),
		}),
	),
	load_balancer_types: z.array(
		z.object({
			id: z.number(),
			name: z.string(),
			prices: z.array(
				z.object({
					location: z.string(),
					price_hourly: PriceSchema,
					price_monthly: PriceSchema,
				}),
			),
		}),
	),
	volume: z.object({
		price_per_gb_month: PriceSchema,
	}),
});

export type Pricing = z.infer<typeof PricingSchema>;

export const PricingResponseSchema = z.object({
	pricing: PricingSchema,
});
