import { Button } from "@/components/ui/button";
import {
  createYaldaRewardCouponAdmin,
  deleteYaldaRewardCouponAdmin,
  getYaldaWheelSpinLimitAdmin,
  getYaldaWheelEmailResultsAdmin,
  getYaldaRewardCouponsAdmin,
  updateYaldaRewardCouponAdmin,
  updateYaldaWheelSpinLimitAdmin,
  type YaldaRewardCoupon,
  type YaldaRewardCouponInput,
  type YaldaWheelEmailResult,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, Trash2 } from "lucide-react";
import {
  getYaldaRewardCard,
  type RewardKind,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaRewards";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import axios from "axios";

const statusClass: Record<string, string> = {
  sent: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
};

type CouponFormState = {
  code: string;
  rewardKind: YaldaRewardCouponInput["rewardKind"];
  market: YaldaRewardCouponInput["market"];
  percentOff: string;
  selectionWeight: string;
  maxSelections: string;
  active: boolean;
  validFrom: string;
  validUntil: string;
};

const emptyCouponForm: CouponFormState = {
  code: "",
  rewardKind: "pot5",
  market: "US",
  percentOff: "5",
  selectionWeight: "1",
  maxSelections: "",
  active: false,
  validFrom: "",
  validUntil: "",
};

const rewardLabels: Record<YaldaRewardCouponInput["rewardKind"], string> = {
  both5: "5% · Both products",
  both10: "10% · Both products",
  pot5: "5% · Pot",
  mandoline5: "5% · Mandoline",
  pot10: "10% · Pot",
  mandoline10: "10% · Mandoline",
  single15: "15% · One item",
  pot15: "15% · Rayhana pot",
  combo15: "15% · Both products",
  mandolineGift: "Gift · Mandoline",
  pot5Extra: "5% · Pot (alternate)",
};

const marketLabels: Record<YaldaRewardCouponInput["market"], string> = {
  US: "Amazon US",
  CA: "Amazon Canada",
  AU: "Amazon Australia",
  DE: "Amazon Germany",
  UK: "Amazon UK",
};

const toLocalDateTime = (value: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
};

const formFromCoupon = (coupon: YaldaRewardCoupon): CouponFormState => ({
  code: coupon.code,
  rewardKind: coupon.rewardKind,
  market: coupon.market,
  percentOff: String(coupon.percentOff),
  selectionWeight: String(coupon.selectionWeight),
  maxSelections: coupon.maxSelections === null ? "" : String(coupon.maxSelections),
  active: coupon.active,
  validFrom: toLocalDateTime(coupon.validFrom),
  validUntil: toLocalDateTime(coupon.validUntil),
});

const toCouponInput = (form: CouponFormState): YaldaRewardCouponInput => ({
  code: form.code.trim().toUpperCase(),
  rewardKind: form.rewardKind,
  market: form.market,
  percentOff: Number(form.percentOff),
  selectionWeight: Number(form.selectionWeight),
  maxSelections: form.maxSelections.trim() ? Number(form.maxSelections) : null,
  active: form.active,
  validFrom: form.validFrom ? new Date(form.validFrom).toISOString() : null,
  validUntil: form.validUntil ? new Date(form.validUntil).toISOString() : null,
});

const couponSaveError = (error: unknown) => {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    const message = error.response?.data?.error;
    if (message === "Invalid coupon details")
      return "Coupon details are invalid. Check the code, offer, discount, weight, and dates.";
    if (message === "Coupon code already exists")
      return "A coupon with this code already exists for that marketplace.";
    if (message) return message;
  }
  return "Could not save coupon. Check the code and its terms.";
};

export default function DashboardYalda() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<YaldaRewardCoupon | null>(null);
  const [form, setForm] = useState<CouponFormState>(emptyCouponForm);
  const [spinLimitInput, setSpinLimitInput] = useState("1");
  const spinLimitSettings = useQuery({
    queryKey: ["dashboard", "yalda-wheel-spin-limit"],
    queryFn: getYaldaWheelSpinLimitAdmin,
  });
  useEffect(() => {
    if (spinLimitSettings.data)
      setSpinLimitInput(String(spinLimitSettings.data.maxSpinsPerIp));
  }, [spinLimitSettings.data]);
  const saveSpinLimit = useMutation({
    mutationFn: updateYaldaWheelSpinLimitAdmin,
    onSuccess: async result => {
      setSpinLimitInput(String(result.maxSpinsPerIp));
      await queryClient.invalidateQueries({
        queryKey: ["dashboard", "yalda-wheel-spin-limit"],
      });
      toast.success("Yalda spin limit saved");
    },
    onError: () => toast.error("Could not save the Yalda spin limit"),
  });
  const results = useQuery({
    queryKey: ["dashboard", "yalda-wheel-email-results"],
    queryFn: getYaldaWheelEmailResultsAdmin,
  });
  const coupons = useQuery({
    queryKey: ["dashboard", "yalda-reward-coupons"],
    queryFn: getYaldaRewardCouponsAdmin,
  });
  const saveCoupon = useMutation({
    mutationFn: (input: YaldaRewardCouponInput) =>
      editing
        ? updateYaldaRewardCouponAdmin({ id: editing.id, ...input })
        : createYaldaRewardCouponAdmin(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["dashboard", "yalda-reward-coupons"],
      });
      setFormOpen(false);
      setEditing(null);
      setForm(emptyCouponForm);
      toast.success("Coupon saved");
    },
    onError: error => toast.error(couponSaveError(error)),
  });
  const removeCoupon = useMutation({
    mutationFn: deleteYaldaRewardCouponAdmin,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["dashboard", "yalda-reward-coupons"],
      });
      toast.success("Coupon deleted");
    },
    onError: () => toast.error("Could not delete this coupon. Used coupons must be deactivated."),
  });

  const openNewCoupon = () => {
    setEditing(null);
    setForm(emptyCouponForm);
    setFormOpen(true);
  };

  const openEditCoupon = (coupon: YaldaRewardCoupon) => {
    setEditing(coupon);
    setForm(formFromCoupon(coupon));
    setFormOpen(true);
  };

  const submitCoupon = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      editing?.sample &&
      form.code.trim().toUpperCase() === editing.code &&
      form.active
    ) {
      toast.error("Replace the sample with a real Amazon coupon code before activating it.");
      return;
    }
    saveCoupon.mutate(toCouponInput(form));
  };

  const confirmDeleteCoupon = (coupon: YaldaRewardCoupon) => {
    if (coupon.selectionCount > 0) {
      toast.error("This coupon has already been selected. Deactivate it to keep its history.");
      return;
    }
    if (window.confirm(`Delete coupon ${coupon.code}? This cannot be undone.`)) {
      removeCoupon.mutate(coupon.id);
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-serif font-bold">Yalda</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage Yalda wheel coupons and result email records.
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-border p-5">
        <div>
          <h3 className="text-xl font-semibold">Wheel spins per IP address</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Set the total number of spins allowed from one public IP address for this Yalda wheel. The limit has no daily reset. People sharing a home, office, or mobile network also share it; the server stores a keyed IP hash, not the raw address.
          </p>
        </div>
        {spinLimitSettings.isError ? (
          <p role="alert" className="text-sm text-destructive">Could not load the current spin limit.</p>
        ) : (
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={event => {
              event.preventDefault();
              saveSpinLimit.mutate(Number(spinLimitInput));
            }}
          >
            <label className="space-y-1 text-sm">
              <span>Allowed spins per IP</span>
              <input
                required
                type="number"
                min="1"
                max="1000"
                step="1"
                className="block w-36 rounded-md border border-input bg-background px-3 py-2"
                value={spinLimitInput}
                onChange={event => setSpinLimitInput(event.target.value)}
                disabled={spinLimitSettings.isLoading || saveSpinLimit.isPending}
              />
            </label>
            <Button type="submit" disabled={spinLimitSettings.isLoading || saveSpinLimit.isPending || !spinLimitInput}>
              {saveSpinLimit.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save limit
            </Button>
            <span className="text-xs text-muted-foreground">1–1000 spins. The new limit applies immediately.</span>
          </form>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold">Yalda wheel result emails</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Latest email delivery requests. Up to 500 records are shown.
            </p>
          </div>
          <Button variant="outline" onClick={() => void results.refetch()} disabled={results.isFetching}>
            {results.isFetching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Refresh
          </Button>
        </div>

        {results.isLoading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading Yalda entries…
          </div>
        ) : results.isError ? (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Could not load Yalda result emails. Refresh to try again.
          </p>
        ) : results.data?.length ? (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[940px] text-left text-sm">
              <thead className="bg-muted/70 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Wheel result</th>
                  <th className="px-4 py-3 font-medium">Coupon code</th>
                  <th className="px-4 py-3 font-medium">Marketplace</th>
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 font-medium">Newsletter</th>
                  <th className="px-4 py-3 font-medium">Delivery</th>
                  <th className="px-4 py-3 font-medium">Received</th>
                </tr>
              </thead>
              <tbody>
                {results.data.map((entry: YaldaWheelEmailResult) => (
                  <tr key={entry.id} className="border-t border-border">
                    <td className="px-4 py-3" dir="ltr">{entry.email}</td>
                    <td className="px-4 py-3">
                      {entry.result === "mandolineGift"
                        ? "Legacy demo gift result"
                        : getYaldaRewardCard(entry.result as RewardKind, entry.language).scope}
                    </td>
                    <td className="px-4 py-3 font-mono" dir="ltr">{entry.couponCode ?? "—"}</td>
                    <td className="px-4 py-3">{entry.market ? marketLabels[entry.market as keyof typeof marketLabels] ?? entry.market : "—"}</td>
                    <td className="px-4 py-3 uppercase">{entry.language}</td>
                    <td className="px-4 py-3">{entry.marketingConsent ? "Opted in" : "No"}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[entry.deliveryStatus] ?? "bg-muted text-muted-foreground"}`}>
                        {entry.deliveryStatus}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No Yalda result emails yet.
          </p>
        )}
      </section>

      <section className="space-y-4 border-t border-border pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold">Yalda Amazon coupons</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Add actual seller-issued codes here. Sample entries are inactive and can’t be awarded.
            </p>
          </div>
          <Button onClick={openNewCoupon}>Add coupon</Button>
        </div>

        {formOpen && (
          <form onSubmit={submitCoupon} className="space-y-4 rounded-xl border border-border bg-background p-5">
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-semibold">{editing ? "Edit coupon" : "New coupon"}</h4>
              {editing?.sample && (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs text-amber-900">
                  Sample code · replace with an Amazon-issued code
                </span>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1 text-sm sm:col-span-2">
                <span>Amazon coupon code</span>
                <input
                  required
                  minLength={4}
                  maxLength={128}
                  pattern="[A-Za-z0-9._-]+"
                  autoCapitalize="characters"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono"
                  value={form.code}
                  disabled={Boolean(editing && editing.selectionCount > 0)}
                  onChange={event => setForm(prev => ({ ...prev, code: event.target.value }))}
                />
              </label>
              <label className="space-y-1 text-sm">
                <span>Offer</span>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.rewardKind}
                  disabled={Boolean(editing && editing.selectionCount > 0)}
                  onChange={event => {
                    const rewardKind = event.target.value as CouponFormState["rewardKind"];
                    const percentOff = rewardKind === "mandolineGift" ? "0" : rewardKind.includes("15") ? "15" : rewardKind.includes("10") ? "10" : "5";
                    setForm(prev => ({ ...prev, rewardKind, percentOff }));
                  }}
                >
                  {Object.entries(rewardLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-sm">
                <span>Marketplace</span>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.market}
                  disabled={Boolean(editing && editing.selectionCount > 0)}
                  onChange={event => setForm(prev => ({ ...prev, market: event.target.value as CouponFormState["market"] }))}
                >
                  {Object.entries(marketLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-sm">
                <span>Discount</span>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.percentOff}
                  disabled={form.rewardKind === "mandolineGift"}
                  onChange={event => setForm(prev => ({ ...prev, percentOff: event.target.value }))}
                >
                  <option value="0">Gift (no discount)</option>
                  <option value="5">5%</option>
                  <option value="10">10%</option>
                  <option value="15">15%</option>
                </select>
              </label>
              <label className="space-y-1 text-sm">
                <span>Selection weight</span>
                <input
                  required
                  type="number"
                  min="1"
                  max="100000"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.selectionWeight}
                  onChange={event => setForm(prev => ({ ...prev, selectionWeight: event.target.value }))}
                />
              </label>
              <label className="space-y-1 text-sm">
                <span>Maximum selections (blank = unlimited)</span>
                <input
                  type="number"
                  min="1"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.maxSelections}
                  onChange={event => setForm(prev => ({ ...prev, maxSelections: event.target.value }))}
                />
              </label>
              <label className="space-y-1 text-sm">
                <span>Starts at</span>
                <input
                  type="datetime-local"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.validFrom}
                  onChange={event => setForm(prev => ({ ...prev, validFrom: event.target.value }))}
                />
              </label>
              <label className="space-y-1 text-sm">
                <span>Expires at</span>
                <input
                  type="datetime-local"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.validUntil}
                  onChange={event => setForm(prev => ({ ...prev, validUntil: event.target.value }))}
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.active}
                onChange={event => setForm(prev => ({ ...prev, active: event.target.checked }))}
              />
              Active · available to the wheel within its dates and selection limit
            </label>
            {editing?.selectionCount ? (
              <p className="text-xs text-muted-foreground">
                Code, offer, and marketplace are locked after the first selection so the history stays accurate.
              </p>
            ) : editing?.sample ? (
              <p className="text-xs text-muted-foreground">
                Replace the sample code with the real Amazon-issued value before saving it as active.
              </p>
            ) : null}
            <div className="flex gap-2">
              <Button type="submit" disabled={saveCoupon.isPending}>
                {saveCoupon.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save coupon
              </Button>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        {coupons.isLoading ? (
          <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading coupons…
          </div>
        ) : coupons.isError ? (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Could not load coupon inventory.
          </p>
        ) : coupons.data?.length ? (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-muted/70 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Offer</th>
                  <th className="px-4 py-3 font-medium">Marketplace</th>
                  <th className="px-4 py-3 font-medium">Weight</th>
                  <th className="px-4 py-3 font-medium">Selections</th>
                  <th className="px-4 py-3 font-medium">Validity</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Manage</th>
                </tr>
              </thead>
              <tbody>
                {coupons.data.map(coupon => (
                  <tr key={coupon.id} className="border-t border-border">
                    <td className="px-4 py-3 font-mono" dir="ltr">
                      {coupon.code}
                      {coupon.sample && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-sans text-[11px] text-amber-900">Sample</span>}
                    </td>
                    <td className="px-4 py-3">{rewardLabels[coupon.rewardKind]}</td>
                    <td className="px-4 py-3">{marketLabels[coupon.market]}</td>
                    <td className="px-4 py-3">{coupon.selectionWeight}</td>
                    <td className="px-4 py-3">{coupon.selectionCount} / {coupon.maxSelections ?? "∞"}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {coupon.validFrom ? new Date(coupon.validFrom).toLocaleDateString() : "Now"}
                      {" – "}
                      {coupon.validUntil ? new Date(coupon.validUntil).toLocaleDateString() : "No expiry"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[coupon.active && !coupon.sample ? "sent" : "failed"]}`}>
                        {coupon.sample ? "Sample · inactive" : coupon.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => openEditCoupon(coupon)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="ml-2 text-destructive hover:text-destructive"
                        title={coupon.selectionCount > 0 ? "Deactivate this used coupon to preserve its selection history" : "Delete coupon"}
                        disabled={coupon.selectionCount > 0 || removeCoupon.isPending}
                        onClick={() => confirmDeleteCoupon(coupon)}
                      >
                        {removeCoupon.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />}
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No coupon codes yet. Add a seller-issued code to make it available to the wheel.
          </p>
        )}
      </section>
    </div>
  );
}
