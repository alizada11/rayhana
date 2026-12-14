import type { Request, Response } from "express";
import { z } from "zod";
import * as queries from "../db/queries";

const rewardPercent: Record<string, number> = {
  pot5: 5,
  mandoline5: 5,
  pot10: 10,
  mandoline10: 10,
  single15: 15,
  combo15: 15,
  pot5Extra: 5,
};

const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(4)
      .max(128)
      .regex(/^[A-Za-z0-9._-]+$/),
    rewardKind: z.enum([
      "pot5",
      "mandoline5",
      "pot10",
      "mandoline10",
      "single15",
      "combo15",
      "pot5Extra",
    ]),
    market: z.enum(["US", "CA", "AU", "DE", "UK"]),
    percentOff: z.number().int().min(5).max(15),
    selectionWeight: z.number().int().min(1).max(100000),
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

export const availability = async (_req: Request, res: Response) => {
  try {
    res.json({ available: await queries.hasActiveYaldaRewardCoupon() });
  } catch (error) {
    console.error("Could not check Yalda coupon availability", error);
    res.status(500).json({ error: "Could not check coupon availability" });
  }
};

export const spin = async (req: Request, res: Response) => {
  const parsed = z.object({ requestId: z.string().uuid() }).safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: "Invalid wheel request" });
  try {
    const selection = await queries.selectYaldaRewardCoupon(
      parsed.data.requestId
    );
    if (!selection) {
      return res.status(409).json({
        code: "NO_ACTIVE_COUPONS",
        error: "There are no active coupons available for this wheel.",
      });
    }
    return res.status(200).json(selection);
  } catch (error) {
    console.error("Could not select Yalda reward coupon", error);
    return res.status(500).json({ error: "Could not select a coupon" });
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
      code: data.code.toUpperCase(),
      sample: false,
      selectionCount: 0,
      validFrom: toDate(validFrom),
      validUntil: toDate(validUntil),
    });
    return res.status(201).json(record);
  } catch (error) {
    console.error("Could not create Yalda reward coupon", error);
    return res.status(409).json({ error: "Coupon code already exists" });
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
    const changedCodeOrReward =
      existing.code !== value.code.toUpperCase() ||
      existing.rewardKind !== value.rewardKind ||
      existing.market !== value.market ||
      existing.percentOff !== value.percentOff;
    if (existing.selectionCount > 0 && changedCodeOrReward) {
      return res.status(409).json({
        error: "This coupon has selections. Create a new code to change its terms.",
      });
    }
    const { validFrom, validUntil, ...data } = value;
    const record = await queries.updateYaldaRewardCoupon(existing.id, {
      ...data,
      code: data.code.toUpperCase(),
      sample: existing.sample && data.code.toUpperCase() === existing.code,
      validFrom: toDate(validFrom),
      validUntil: toDate(validUntil),
    });
    return res.json(record);
  } catch (error) {
    console.error("Could not update Yalda reward coupon", error);
    return res.status(409).json({ error: "Could not save coupon changes" });
  }
};

export const deleteCoupon = async (req: Request, res: Response) => {
  const parsed = z.string().uuid().safeParse(req.params.id);
  if (!parsed.success) return res.status(400).json({ error: "Invalid coupon id" });
  try {
    const result = await queries.deleteYaldaRewardCouponIfUnused(parsed.data);
    if (!result) return res.status(404).json({ error: "Coupon not found" });
    if (!result.deleted) {
      return res.status(409).json({
        error: "This coupon has already been selected. Deactivate it to keep its history.",
      });
    }
    return res.status(200).json({ deleted: true });
  } catch (error) {
    console.error("Could not delete Yalda reward coupon", error);
    return res.status(409).json({ error: "Could not delete coupon" });
  }
};
