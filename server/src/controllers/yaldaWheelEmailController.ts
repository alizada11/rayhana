import type { Request, Response } from "express";
import { z } from "zod";
import * as queries from "../db/queries";
import { isCampaignEmailConfigured, sendYaldaWheelResultEmail } from "../utils/mailer";

const payloadSchema = z.object({
  requestId: z.string().uuid(),
  selectionId: z.string().uuid(),
  email: z.string().trim().email().max(254),
  language: z.enum(["en", "fa", "ps"]),
  marketingConsent: z.boolean().default(false),
});

export const deliverResult = async (req: Request, res: Response) => {
  const parsed = payloadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid Yalda result request" });
  }

  const payload = parsed.data;
  const email = payload.email.toLowerCase();
  try {
    const selection = await queries.getYaldaRewardSelection(payload.selectionId);
    if (!selection) return res.status(404).json({ error: "Wheel result not found" });

    const selectionEmail = await queries.getYaldaWheelEmailResultBySelectionId(
      payload.selectionId
    );
    if (selectionEmail && selectionEmail.email !== email) {
      return res.status(409).json({ error: "An email was already assigned to this result" });
    }
    if (selectionEmail?.deliveryStatus === "sent") {
      return res.status(200).json({ sent: true, alreadySent: true });
    }

    const record = selectionEmail
      ? await queries.updateYaldaWheelEmailResultDelivery(selectionEmail.id, "pending")
      : await queries.createYaldaWheelEmailResult({
          requestId: payload.requestId,
          selectionId: payload.selectionId,
          email,
          result: selection.rewardKind,
          language: payload.language,
          marketingConsent: payload.marketingConsent,
          deliveryStatus: "pending",
        });
    if (!record) return res.status(500).json({ error: "Could not save result" });
    if (record.selectionId !== payload.selectionId) {
      return res.status(409).json({ error: "Email request does not match this wheel result" });
    }
    if (record.deliveryStatus === "sent") {
      return res.status(200).json({ sent: true, alreadySent: true });
    }

    if (payload.marketingConsent) {
      try {
        const subscribed = await queries.getNewsletterSubscriptionByEmail(email);
        if (!subscribed) {
          await queries.createNewsletterSubscription({
            email,
            country: null,
            ip: null,
          });
        }
      } catch (error) {
        console.error("Could not save opted-in Yalda newsletter subscription", error);
      }
    }

    if (!isCampaignEmailConfigured()) {
      await queries.updateYaldaWheelEmailResultDelivery(record.id, "failed");
      return res.status(503).json({ sent: false, reason: "not_configured" });
    }

    try {
      await sendYaldaWheelResultEmail({
        to: email,
        code: selection.code,
        rewardKind: selection.rewardKind,
        marketplace: selection.marketplace,
        market: selection.market,
        percentOff: selection.percentOff,
        language: payload.language,
      });
      await queries.updateYaldaWheelEmailResultDelivery(record.id, "sent");
      return res.status(200).json({ sent: true });
    } catch (error) {
      await queries.updateYaldaWheelEmailResultDelivery(record.id, "failed");
      console.error("Yalda wheel result email delivery failed", error);
      return res.status(502).json({ sent: false, reason: "delivery_failed" });
    }
  } catch (error) {
    console.error("Could not store Yalda wheel result email", error);
    return res.status(500).json({ error: "Could not store result" });
  }
};

export const listResults = async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, Number.parseInt(String(req.query.pageSize ?? "25"), 10) || 25)
    );
    const [items, total] = await Promise.all([
      queries.listYaldaWheelEmailResults(pageSize, (page - 1) * pageSize),
      queries.countYaldaWheelEmailResults(),
    ]);
    res.status(200).json({ items, total, page, pageSize });
  } catch (error) {
    console.error("Error listing Yalda wheel email results", error);
    res.status(500).json({ error: "Failed to fetch Yalda results" });
  }
};
