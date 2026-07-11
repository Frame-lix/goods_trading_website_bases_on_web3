import { OrderStatus, ProductCondition, ProductStatus, ReportReason, ReportStatus } from "@prisma/client";
import { isAddress } from "viem";
import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .max(72, "Password is too long");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(40),
  email: z.string().trim().email().max(120).transform((value) => value.toLowerCase()),
  password: passwordSchema
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(120).transform((value) => value.toLowerCase()),
  password: z.string().min(1)
});

export const walletAddressSchema = z.object({
  address: z
    .string()
    .trim()
    .refine((value) => isAddress(value), "Invalid wallet address")
    .transform((value) => value.toLowerCase())
});

export const walletSignInSchema = walletAddressSchema.extend({
  nonce: z.string().uuid(),
  message: z.string().min(20).max(1000),
  signature: z.string().regex(/^0x[a-fA-F0-9]+$/)
});

export const productQuerySchema = z.object({
  q: z.string().trim().max(80).optional().default(""),
  category: z.string().trim().max(80).optional().default(""),
  condition: z.nativeEnum(ProductCondition).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  sort: z.enum(["latest", "price_asc", "price_desc", "popular"]).optional().default("latest"),
  take: z.coerce.number().int().min(1).max(60).optional().default(24)
});

export const productCreateSchema = z.object({
  title: z.string().trim().min(4).max(80),
  description: z.string().trim().min(20).max(3000),
  price: z.coerce.number().positive().max(9999999),
  currency: z.string().trim().length(3).optional().default("CNY"),
  condition: z.nativeEnum(ProductCondition),
  categoryId: z.string().cuid(),
  location: z.string().trim().min(2).max(50),
  images: z
    .array(
      z.object({
        url: z.string().min(1).max(500),
        alt: z.string().max(120).optional()
      })
    )
    .min(1)
    .max(9),
  status: z.nativeEnum(ProductStatus).optional().default(ProductStatus.ON_SALE)
});

export const productUpdateSchema = productCreateSchema.partial().extend({
  status: z.nativeEnum(ProductStatus).optional()
});

export const idParamSchema = z.object({
  id: z.string().cuid()
});

export type ProductQueryInput = z.infer<typeof productQuerySchema>;

export const orderCreateSchema = z.object({
  productId: z.string().cuid(),
  note: z.string().trim().max(500).optional()
});

export const orderQuerySchema = z.object({
  role: z.enum(["buyer", "seller", "all"]).optional().default("buyer"),
  status: z.nativeEnum(OrderStatus).optional()
});

export const orderActionSchema = z.object({
  action: z.enum(["PAY", "SHIP", "COMPLETE", "CANCEL", "DISPUTE"]),
  note: z.string().trim().max(500).optional()
});

export const conversationCreateSchema = z.object({
  userId: z.string().cuid().optional(),
  productId: z.string().cuid().optional(),
  orderId: z.string().cuid().optional()
}).refine((value) => value.userId || value.productId || value.orderId, {
  message: "userId, productId, or orderId is required"
});

export const messageQuerySchema = z.object({
  conversationId: z.string().cuid(),
  after: z.string().datetime().optional()
});

export const messageCreateSchema = z.object({
  conversationId: z.string().cuid(),
  body: z.string().trim().min(1).max(2000)
});

export const reviewCreateSchema = z.object({
  orderId: z.string().cuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(4).max(1000)
});

export const reportCreateSchema = z.object({
  productId: z.string().cuid().optional(),
  orderId: z.string().cuid().optional(),
  reportedUserId: z.string().cuid().optional(),
  reason: z.nativeEnum(ReportReason),
  details: z.string().trim().min(8).max(1500)
}).refine((value) => value.productId || value.orderId || value.reportedUserId, {
  message: "At least one report target is required"
});

export const notificationQuerySchema = z.object({
  unreadOnly: z.coerce.boolean().optional().default(false)
});

export const notificationUpdateSchema = z.object({
  notificationId: z.string().cuid().optional(),
  markAllRead: z.boolean().optional().default(false)
});

export const adminReportUpdateSchema = z.object({
  status: z.nativeEnum(ReportStatus)
});
