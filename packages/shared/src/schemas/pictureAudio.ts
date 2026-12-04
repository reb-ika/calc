import { z } from 'zod';
import { ContentStatusSchema, LanguageSchema } from '../enums.js';

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  am: z.string().min(1),
  om: z.string().min(1),
  ti: z.string().min(1),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

export const PictureCardCategorySchema = z.enum([
  'immediate',
  'support',
  'rights',
  'digital',
  'hotline',
]);
export type PictureCardCategory = z.infer<typeof PictureCardCategorySchema>;

export const LengthTierSchema = z.enum(['1min', '5min', 'full']);
export type LengthTier = z.infer<typeof LengthTierSchema>;

export const ReviewStatusMapSchema = z.object({
  am: ContentStatusSchema,
  om: ContentStatusSchema,
  ti: ContentStatusSchema,
  en: ContentStatusSchema,
});
export type ReviewStatusMap = z.infer<typeof ReviewStatusMapSchema>;

export const PictureCardStepSchema = z.object({
  text: LocalizedTextSchema,
});
export type PictureCardStep = z.infer<typeof PictureCardStepSchema>;

export const PictureCardAudioMapSchema = z.object({
  am: z.string().min(1).optional(),
  om: z.string().min(1).optional(),
  ti: z.string().min(1).optional(),
  en: z.string().min(1).optional(),
});
export type PictureCardAudioMap = z.infer<typeof PictureCardAudioMapSchema>;

export const PictureCardSchema = z.object({
  id: z.string().min(1),
  category: PictureCardCategorySchema,
  iconId: z.string().min(1),
  title: LocalizedTextSchema,
  body: LocalizedTextSchema,
  steps: z.array(PictureCardStepSchema).optional(),
  audio: PictureCardAudioMapSchema.optional(),
  reviewStatus: ReviewStatusMapSchema,
  lengthTier: LengthTierSchema,
});
export type PictureCard = z.infer<typeof PictureCardSchema>;

export const PictureOptionSchema = z.object({
  id: z.string().min(1),
  iconId: z.string().min(1),
  label: LocalizedTextSchema,
  targetCardId: z.string().min(1),
});
export type PictureOption = z.infer<typeof PictureOptionSchema>;

export const AudioManifestItemSchema = z.object({
  cardId: z.string().min(1),
  lang: LanguageSchema,
  file: z.string().min(1),
  durationSec: z.number().nonnegative(),
  transcript: z.string().min(1),
  reviewStatus: ContentStatusSchema,
});
export type AudioManifestItem = z.infer<typeof AudioManifestItemSchema>;
