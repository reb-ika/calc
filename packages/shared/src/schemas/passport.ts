// OWNER: Jemmy | TASK: A2 | STATUS: stub
import { z } from 'zod';
import { PASSPORT_CODE_LENGTH } from '../constants.js';
import { ConsentScopeSchema } from '../enums.js';

// TODO: Finalize PassportCreateSchema fields (ciphertext, iv, routing, code_word_hash) in A2.
export const PassportCreateSchema = z.object({
  scopes: z.array(ConsentScopeSchema),
});

export type PassportCreate = z.infer<typeof PassportCreateSchema>;

// TODO: Finalize PassportStatusRequestSchema fields in A2.
export const PassportStatusRequestSchema = z.object({
  code: z.string().length(PASSPORT_CODE_LENGTH),
});

export type PassportStatusRequest = z.infer<typeof PassportStatusRequestSchema>;
