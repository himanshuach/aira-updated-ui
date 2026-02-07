import { z } from 'zod';

export const RuleSchema = z.object({
  id: z.string(),
  name: z.string(),
  trigger: z.string(),
  action: z.string(),
  isActive: z.boolean(),
  category: z.enum(['whatsapp', 'email', 'calendar', 'general', 'slack', 'notion']),
  lastRun: z.string().optional(),
});

export type Rule = z.infer<typeof RuleSchema>;