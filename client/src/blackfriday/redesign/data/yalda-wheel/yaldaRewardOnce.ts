import {
  NoActiveYaldaCouponsError,
  requestYaldaRewardSelection,
  type YaldaRewardSelection,
} from "@/lib/api";

export const REWARD_ONCE_LOCK_NAME = "rayhana:yalda:reward-once:v3";
export const LIVE_REWARD_STORAGE_KEY = "rayhana:yalda:reward-live:v3";

export class RewardOnceSelectionError extends Error {
  constructor(cause?: unknown) {
    super("Secure reward selection is unavailable", { cause });
    this.name = "RewardOnceSelectionError";
  }
}

export type RewardOnceAccess = {
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  locks: Pick<LockManager, "request">;
};

type PendingRewardRequest = {
  version: 3;
  status: "pending";
  requestId: string;
};

type SavedReward = {
  version: 3;
  status: "complete";
  selection: YaldaRewardSelection;
};

function parseSelection(value: unknown): value is YaldaRewardSelection {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const selection = value as Record<string, unknown>;
  return (
    typeof selection.selectionId === "string" &&
    typeof selection.requestId === "string" &&
    typeof selection.selectedAt === "string" &&
    typeof selection.couponId === "string" &&
    typeof selection.code === "string" &&
    [
      "pot5",
      "mandoline5",
      "pot10",
      "mandoline10",
      "single15",
      "combo15",
      "pot5Extra",
    ].includes(String(selection.rewardKind)) &&
    ["US", "CA", "AU", "DE", "UK"].includes(String(selection.market)) &&
    typeof selection.percentOff === "number" &&
    (selection.validUntil === null || typeof selection.validUntil === "string")
  );
}

function readStored(
  storage: RewardOnceAccess["storage"]
): PendingRewardRequest | SavedReward | null {
  const raw = storage.getItem(LIVE_REWARD_STORAGE_KEY);
  if (raw === null) return null;
  if (raw.length > 4096) throw new Error("Saved reward record is too large");
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
    throw new Error("Saved reward record is invalid");
  const record = parsed as Record<string, unknown>;
  if (
    record.version === 3 &&
    record.status === "pending" &&
    typeof record.requestId === "string" &&
    Object.keys(record).sort().join(",") === "requestId,status,version"
  ) {
    return record as PendingRewardRequest;
  }
  if (
    record.version === 3 &&
    record.status === "complete" &&
    Object.keys(record).sort().join(",") === "selection,status,version" &&
    parseSelection(record.selection)
  ) {
    return record as SavedReward;
  }
  throw new Error("Saved reward record is invalid");
}

function savePending(storage: RewardOnceAccess["storage"], requestId: string) {
  const record: PendingRewardRequest = { version: 3, status: "pending", requestId };
  const raw = JSON.stringify(record);
  storage.setItem(LIVE_REWARD_STORAGE_KEY, raw);
  if (storage.getItem(LIVE_REWARD_STORAGE_KEY) !== raw)
    throw new Error("Reward request could not be retained");
}

function saveSelection(
  storage: RewardOnceAccess["storage"],
  selection: YaldaRewardSelection
): SavedReward {
  const record: SavedReward = { version: 3, status: "complete", selection };
  const raw = JSON.stringify(record);
  storage.setItem(LIVE_REWARD_STORAGE_KEY, raw);
  if (storage.getItem(LIVE_REWARD_STORAGE_KEY) !== raw)
    throw new Error("Reward result could not be retained");
  return record;
}

export function getRewardOnceAccess(): RewardOnceAccess {
  if (typeof window === "undefined" || typeof navigator === "undefined")
    throw new Error("Browser reward persistence is unavailable");
  const storage = window.localStorage;
  const locks = navigator.locks;
  if (
    !storage ||
    typeof storage.getItem !== "function" ||
    typeof storage.setItem !== "function" ||
    typeof storage.removeItem !== "function" ||
    typeof locks?.request !== "function" ||
    typeof window.crypto?.randomUUID !== "function"
  ) {
    throw new Error("Browser reward persistence requires storage and Web Locks");
  }
  return { storage, locks };
}

async function recoverPending(
  access: RewardOnceAccess,
  pending: PendingRewardRequest,
  isActive: () => boolean
): Promise<SavedReward | null> {
  try {
    const selection = await requestYaldaRewardSelection(pending.requestId);
    if (!isActive()) {
      saveSelection(access.storage, selection);
      return null;
    }
    return saveSelection(access.storage, selection);
  } catch (error) {
    if (error instanceof NoActiveYaldaCouponsError) {
      access.storage.removeItem(LIVE_REWARD_STORAGE_KEY);
      return null;
    }
    throw error;
  }
}

async function readOrRecover(
  access: RewardOnceAccess,
  isActive: () => boolean
): Promise<SavedReward | null> {
  const stored = readStored(access.storage);
  if (!stored) return null;
  if (stored.status === "complete") return stored;
  return recoverPending(access, stored, isActive);
}

export async function readOnceReward(
  access: RewardOnceAccess,
  isActive: () => boolean = () => true
): Promise<SavedReward | null> {
  return access.locks.request(
    REWARD_ONCE_LOCK_NAME,
    { mode: "exclusive" },
    async () => {
      if (!isActive()) return null;
      return readOrRecover(access, isActive);
    }
  );
}

export async function claimOnceReward(
  access: RewardOnceAccess,
  isActive: () => boolean = () => true
): Promise<{ record: SavedReward; created: boolean } | null> {
  return access.locks.request(
    REWARD_ONCE_LOCK_NAME,
    { mode: "exclusive" },
    async () => {
      if (!isActive()) return null;
      const existing = await readOrRecover(access, isActive);
      if (existing) return { record: existing, created: false };

      const requestId = window.crypto.randomUUID();
      savePending(access.storage, requestId);
      try {
        const selection = await requestYaldaRewardSelection(requestId);
        const record = saveSelection(access.storage, selection);
        return { record, created: true };
      } catch (error) {
        if (error instanceof NoActiveYaldaCouponsError)
          access.storage.removeItem(LIVE_REWARD_STORAGE_KEY);
        throw error;
      }
    }
  );
}
