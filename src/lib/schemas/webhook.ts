import { z } from 'zod';

export const WebhookProviderSchema = z.enum(['kiwify', 'hubla', 'cartpanda']);

export const WebhookEventTypeSchema = z.enum([
  'purchase_approved',
  'refund',
  'chargeback',
]);

export const EntitlementFlagSchema = z.enum([
  'has_core',
  'has_bump_toys',
  'has_upsell_chef',
]);

export const WebhookEventNormalizedSchema = z.object({
  provider: WebhookProviderSchema,
  providerEventId: z.string().trim().min(1),
  eventType: WebhookEventTypeSchema,
  productSku: z.string().trim().min(1),
  entitlementFlag: EntitlementFlagSchema,
  customerEmail: z.string().trim().email(),
  customerName: z.string().trim().max(120).optional(),
  customerPhone: z.string().trim().max(40).optional(),
  occurredAt: z.string().datetime({ offset: true }),
  rawPayload: z.record(z.unknown()),
});

export type WebhookProvider = z.infer<typeof WebhookProviderSchema>;
export type WebhookEventType = z.infer<typeof WebhookEventTypeSchema>;
export type EntitlementFlag = z.infer<typeof EntitlementFlagSchema>;
export type WebhookEventNormalized = z.infer<
  typeof WebhookEventNormalizedSchema
>;
