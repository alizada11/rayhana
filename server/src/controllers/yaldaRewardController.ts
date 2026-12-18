import type { Request, Response } from "express";
import { z } from "zod";
import * as queries from "../db/queries";

const rewardPercent: Record<string, number> = {
  both5: 5,
  both10: 10,
  pot5: 5,
  mandoline5: 5,
  pot10: 10,
  mandoline10: 10,
  single15: 15,
  pot15: 15,
  combo15: 15,
  mandolineGift: 0,
  pot5Extra: 5,
};
const amazonMarketSchema = z.enum([
  "US",
  "CA",
  "AU",
  "DE",
  "UK",
  "BE",
  "NL",
  "IT",
  "SE",
]);
const couponMarketplaceSchema = z.enum(["AMAZON", "SHOPINO24"]);

const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(4)
      .max(128)
      .regex(/^[A-Za-z0-9._-]+$/)
      .nullable(),
    marketplace: couponMarketplaceSchema,
    rewardKind: z.enum([
      "both5",
      "both10",
      "pot5",
      "mandoline5",
      "pot10",
      "mandoline10",
      "single15",
      "pot15",
      "combo15",
      "mandolineGift",
      "pot5Extra",
    ]),
    percentOff: z.number().int().min(0).max(15),
    selectionWeight: z.number().int().min(0).max(100000),
    maxSelections: z.number().int().positive().nullable(),
    active: z.boolean(),
    validFrom: z.string().nullable(),
    validUntil: z.string().nullable(),
  })
  .superRefine((value, ctx) => {
    if (rewardPercent[value.rewardKind] !== value.percentOff) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["percentOff"],
        message: "Discount percent must match the selected reward type",
      });
    }
    if ((value.rewardKind === "mandolineGift") !== (value.code === null)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["code"],
        message: "Gift rewards must not have a code; other rewards require one",
      });
    }
    for (const field of ["validFrom", "validUntil"] as const) {
      if (value[field] && Number.isNaN(Date.parse(value[field]!))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field],
          message: "Enter a valid date",
        });
      }
    }
    if (
      value.validFrom &&
      value.validUntil &&
      Date.parse(value.validUntil) <= Date.parse(value.validFrom)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["validUntil"],
        message: "End date must be after the start date",
      });
    }
  });

const toDate = (value: string | null) => (value ? new Date(value) : null);

export const availability = async (req: Request, res: Response) => {
  const market = amazonMarketSchema.safeParse(req.query.market ?? "US");
  if (!market.success)
    return res.status(400).json({ error: "Invalid Amazon timezone market" });
  try {
    const ipAddress = req.ip || req.socket.remoteAddress;
    if (!ipAddress) return res.status(400).json({ error: "Client IP is unavailable" });
    const [coupons, spins] = await Promise.all([
      queries.getActiveYaldaRewardCouponWeights(market.data),
      queries.getYaldaWheelIpSpinStatus(ipAddress),
    ]);
    // Keep per-reward selection weights and exhausted-inventory details server-side.
    res.json({
      available: coupons.available,
      configuredKinds: coupons.configuredKinds,
      ...spins,
    });
  } catch (error) {
    console.error("Could not check Yalda coupon availability", error);
    res.status(500).json({ error: "Could not check coupon availability" });
  }
};

export const spin = async (req: Request, res: Response) => {
  const parsed = z.object({
    requestId: z.string().uuid(),
    market: amazonMarketSchema.default("US"),
  }).safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: "Invalid wheel request" });
  try {
    const ipAddress = req.ip || req.socket.remoteAddress;
    if (!ipAddress) return res.status(400).json({ error: "Client IP is unavailable" });
    const result = await queries.selectYaldaRewardCoupon(
      parsed.data.requestId,
      ipAddress,
      parsed.data.market
    );
    if (!result) {
      return res.status(409).json({
        code: "NO_ACTIVE_COUPONS",
        error: "There are no active coupons available for this wheel.",
      });
    }
    if ("limitReached" in result) {
      return res.status(429).json({
        code: "IP_SPIN_LIMIT_REACHED",
        error: "This IP address has reached the Yalda wheel spin limit.",
        spinLimit: result.spinLimit,
        spinsUsed: result.spinsUsed,
        spinsRemaining: result.spinsRemaining,
      });
    }
    return res.status(200).json(result);
  } catch (error) {
    console.error("Could not select Yalda reward coupon", error);
    return res.status(500).json({ error: "Could not select a coupon" });
  }
};

export const getSpinLimit = async (_req: Request, res: Response) => {
  try {
    return res.json({ maxSpinsPerIp: await queries.getYaldaWheelSpinLimit() });
  } catch (error) {
    console.error("Could not load Yalda wheel spin limit", error);
    return res.status(500).json({ error: "Could not load wheel settings" });
  }
};

export const updateSpinLimit = async (req: Request, res: Response) => {
  const parsed = z.object({ maxSpinsPerIp: z.number().int().min(1).max(1000) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Spin limit must be between 1 and 1000" });
  try {
    const maxSpinsPerIp = await queries.saveYaldaWheelSpinLimit(parsed.data.maxSpinsPerIp);
    return res.json({ maxSpinsPerIp });
  } catch (error) {
    console.error("Could not update Yalda wheel spin limit", error);
    return res.status(500).json({ error: "Could not save wheel settings" });
  }
};

export const listCoupons = async (_req: Request, res: Response) => {
  try {
    return res.json(await queries.listYaldaRewardCoupons());
  } catch (error) {
    console.error("Could not list Yalda reward coupons", error);
    return res.status(500).json({ error: "Could not load coupons" });
  }
};

export const createCoupon = async (req: Request, res: Response) => {
  const parsed = couponSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: "Invalid coupon details" });
  try {
    const { validFrom, validUntil, ...data } = parsed.data;
    const record = await queries.createYaldaRewardCoupon({
      ...data,
      market: "GLOBAL",
      code: data.code?.toUpperCase() ?? null,
      sample: false,
      selectionCount: 0,
      validFrom: toDate(validFrom),
      validUntil: toDate(validUntil),
    });
    return res.status(201).json(record);
  } catch (error) {
    console.error("Could not create Yalda reward coupon", error);
    const databaseError = error as { code?: unknown; constraint?: unknown };
    if (
      databaseError.code === "23505" &&
      databaseError.constraint === "yalda_reward_coupons_market_kind_code_unique"
    ) {
      return res.status(409).json({ error: "Coupon code already exists for this marketplace and offer" });
    }
    return res.status(500).json({ error: "Could not create coupon" });
  }
};

export const updateCoupon = async (req: Request, res: Response) => {
  const parsed = couponSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: "Invalid coupon details" });
  try {
    const existing = (await queries.listYaldaRewardCoupons()).find(
      item => item.id === req.params.id
    );
    if (!existing) return res.status(404).json({ error: "Coupon not found" });
    const value = parsed.data;
    const { validFrom, validUntil, ...data } = value;
    const record = await queries.updateYaldaRewardCoupon(existing.id, {
      ...data,
      market: "GLOBAL",
      code: data.code?.toUpperCase() ?? null,
      sample: existing.sample && data.code?.toUpperCase() === existing.code,
      validFrom: toDate(validFrom),
      validUntil: toDate(validUntil),
    });
    return res.json(record);
  } catch (error) {
    console.error("Could not update Yalda reward coupon", error);
    const databaseError = error as { code?: unknown; constraint?: unknown };
    if (
      databaseError.code === "23505" &&
      databaseError.constraint === "yalda_reward_coupons_market_kind_code_unique"
    ) {
      return res.status(409).json({ error: "Coupon code already exists for this marketplace and offer" });
    }
    return res.status(409).json({ error: "Could not save coupon changes" });
  }
};

export const deleteCoupon = async (req: Request, res: Response) => {
  const parsed = z.string().uuid().safeParse(req.params.id);
  if (!parsed.success) return res.status(400).json({ error: "Invalid coupon id" });
  try {
    const result = await queries.deleteYaldaRewardCoupon(parsed.data);
    if (!result) return res.status(404).json({ error: "Coupon not found" });
    return res.status(200).json({ deleted: true });
  } catch (error) {
    console.error("Could not delete Yalda reward coupon", error);
    return res.status(409).json({ error: "Could not delete coupon" });
  }
};
