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
  type YaldaCouponMarketplace,
  type YaldaWheelEmailResult,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  getYaldaRewardCard,
  type RewardKind,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaRewards";
import {
  formatYaldaSharedDateTime,
  fromYaldaSharedDateTimeInput,
  toYaldaSharedDateTimeInput,
} from "@/blackfriday/redesign/data/yalda-wheel/marketTimezones";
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
  marketplace: YaldaCouponMarketplace;
  percentOff: string;
  selectionWeight: string;
  maxSelections: string;
  active: boolean;
  validFrom: string;
  validUntil: string;
};

const emptyCouponForm: CouponFormState = {
  code: "",
  rewardKind: "both5",
  marketplace: "AMAZON",
  percentOff: "5",
  selectionWeight: "1",
  maxSelections: "",
  active: false,
  validFrom: "2026-12-21T00:00:00",
  validUntil: "2026-12-23T00:00:00",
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

const defaultChanceWeight: Record<YaldaRewardCouponInput["rewardKind"], string> = {
  both5: "1",
  both10: "40",
  pot5: "0",
  mandoline5: "0",
  pot10: "0",
  mandoline10: "0",
  single15: "0",
  pot15: "38",
  combo15: "120",
  mandolineGift: "1",
  pot5Extra: "0",
};

const marketplaceLabels: Record<YaldaCouponMarketplace, string> = {
  AMAZON: "Amazon",
  SHOPINO24: "Shopino24",
};

const formatMarketTime = (
  value: string | null,
  fallback: string,
  inclusiveEnd = false
) =>
  value
    ? formatYaldaSharedDateTime(value, "en", inclusiveEnd)
    : fallback;

const formFromCoupon = (coupon: YaldaRewardCoupon): CouponFormState => ({
  code: coupon.code ?? "",
  rewardKind: coupon.rewardKind,
  marketplace: coupon.marketplace,
  percentOff: String(coupon.percentOff),
  selectionWeight: String(coupon.selectionWeight),
  maxSelections: coupon.maxSelections === null ? "" : String(coupon.maxSelections),
  active: coupon.active,
  validFrom: toYaldaSharedDateTimeInput(coupon.validFrom),
  validUntil: toYaldaSharedDateTimeInput(coupon.validUntil),
});

const toCouponInput = (form: CouponFormState): YaldaRewardCouponInput | null => {
  const validFrom = fromYaldaSharedDateTimeInput(form.validFrom);
  const validUntil = fromYaldaSharedDateTimeInput(form.validUntil);
  if (validFrom === undefined || validUntil === undefined) return null;
  return {
    code: form.rewardKind === "mandolineGift" ? null : form.code.trim().toUpperCase(),
    rewardKind: form.rewardKind,
    marketplace: form.marketplace,
    percentOff: Number(form.percentOff),
    selectionWeight: Number(form.selectionWeight),
    maxSelections: form.maxSelections.trim() ? Number(form.maxSelections) : null,
    active: form.active,
    validFrom,
    validUntil,
  };
};

const couponSaveError = (error: unknown) => {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    const message = error.response?.data?.error;
    if (message === "Invalid coupon details")
      return "Coupon details are invalid. Check the code, offer, discount, weight, and dates.";
    if (message === "Coupon code already exists for this marketplace and offer")
      return "This coupon code is already assigned to that offer on this marketplace.";
    if (message) return message;
  }
  return "Could not save coupon. Check the code and its terms.";
};

export default function DashboardYalda() {
  const queryClient = useQueryClient();
  const [resultsPage, setResultsPage] = useState(1);
  const [exportingEmails, setExportingEmails] = useState(false);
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
    queryKey: ["dashboard", "yalda-wheel-email-results", resultsPage],
    queryFn: () => getYaldaWheelEmailResultsAdmin({ page: resultsPage }),
  });
  const resultsPageSize = results.data?.pageSize ?? 25;
  const resultsTotal = results.data?.total ?? 0;
  const resultsPageCount = Math.max(1, Math.ceil(resultsTotal / resultsPageSize));

  const exportEmails = async () => {
    if (exportingEmails) return;
    setExportingEmails(true);
    try {
      const firstPage = await getYaldaWheelEmailResultsAdmin({ page: 1, pageSize: 100 });
      const entries = [...firstPage.items];
      for (let page = 2; page <= Math.ceil(firstPage.total / firstPage.pageSize); page++) {
        const nextPage = await getYaldaWheelEmailResultsAdmin({
          page,
          pageSize: firstPage.pageSize,
        });
        entries.push(...nextPage.items);
      }
      const csvCell = (value: string | number | boolean | null) => {
        let text = value == null ? "" : String(value);
        if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
        return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
      };
      const rows = [
        ["Email", "Wheel result", "Coupon code", "Marketplace", "Language", "Newsletter", "Delivery", "Received"],
        ...entries.map(entry => [
          entry.email,
          entry.result,
          entry.couponCode,
          entry.marketplace ? marketplaceLabels[entry.marketplace] : entry.market,
          entry.language,
          entry.marketingConsent ? "Opted in" : "No",
          entry.deliveryStatus,
          entry.createdAt,
        ]),
      ];
      const csv = `\uFEFF${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}`;
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `yalda-wheel-emails-${new Date().toISOString().slice(0, 10)}.csv`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      toast.success(`Exported ${entries.length} Yalda email records`);
    } catch {
      toast.error("Could not export Yalda email records");
    } finally {
      setExportingEmails(false);
    }
  };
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
    onError: () => toast.error("Could not delete this coupon."),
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
      form.rewardKind !== "mandolineGift" &&
      form.code.trim().toUpperCase() === editing.code &&
      form.active
    ) {
      toast.error("Replace the sample with a real code for the selected marketplace before activating it.");
      return;
    }
    const input = toCouponInput(form);
    if (!input) {
      toast.error("Enter a valid local date and time.");
      return;
    }
    saveCoupon.mutate(input);
  };

  const confirmDeleteCoupon = (coupon: YaldaRewardCoupon) => {
    const historyWarning = coupon.selectionCount > 0
      ? ` This also permanently deletes its ${coupon.selectionCount} saved spin result${coupon.selectionCount === 1 ? "" : "s"}.`
      : "";
    if (window.confirm(`Delete coupon ${coupon.code ?? "Mandoline gift"}? This cannot be undone.${historyWarning}`)) {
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
              Browse email delivery requests or export all records as a CSV that opens in Excel.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => void exportEmails()}
              disabled={exportingEmails || resultsTotal === 0}
            >
              {exportingEmails ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => void results.refetch()} disabled={results.isFetching}>
              {results.isFetching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              Refresh
            </Button>
          </div>
        </div>

        {results.isLoading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading Yalda entries…
          </div>
        ) : results.isError ? (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Could not load Yalda result emails. Refresh to try again.
          </p>
        ) : results.data?.items.length ? (
          <>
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
                {results.data.items.map((entry: YaldaWheelEmailResult) => (
                  <tr key={entry.id} className="border-t border-border">
                    <td className="px-4 py-3" dir="ltr">{entry.email}</td>
                    <td className="px-4 py-3">
                      {entry.result === "mandolineGift"
                        ? "Legacy demo gift result"
                        : getYaldaRewardCard(entry.result as RewardKind, entry.language).scope}
                    </td>
                    <td className="px-4 py-3 font-mono" dir="ltr">{entry.couponCode ?? "—"}</td>
                    <td className="px-4 py-3">{entry.marketplace ? marketplaceLabels[entry.marketplace] : "—"}</td>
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {resultsTotal} records · Page {resultsPage} of {resultsPageCount}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={resultsPage <= 1 || results.isFetching}
                  onClick={() => setResultsPage(page => Math.max(1, page - 1))}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" /> Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={resultsPage >= resultsPageCount || results.isFetching}
                  onClick={() => setResultsPage(page => Math.min(resultsPageCount, page + 1))}
                >
                  Next <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No Yalda result emails yet.
          </p>
        )}
      </section>

      <section className="space-y-4 border-t border-border pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold">Yalda coupons</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Add seller-issued codes for Amazon or Shopino24. Visitors do not need to choose a marketplace; the wheel selects an eligible offer and shows where it can be used. Mandoline gift rewards do not need a code.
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
                  Sample code · replace with a real code for its marketplace
                </span>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {form.rewardKind === "mandolineGift" ? (
                <p className="rounded-md bg-muted/60 p-3 text-sm sm:col-span-2">
                  This gift result has no coupon code. Winners claim it by sending a screenshot to Rayhana.
                </p>
              ) : (
                <label className="space-y-1 text-sm sm:col-span-2">
                  <span>Coupon code</span>
                  <input
                    required
                    minLength={4}
                    maxLength={128}
                    pattern="(?:[A-Za-z0-9._]|-)+"
                    autoCapitalize="characters"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono"
                    value={form.code}
                    onChange={event => setForm(prev => ({ ...prev, code: event.target.value }))}
                  />
                </label>
              )}
              <label className="space-y-1 text-sm">
                <span>Marketplace</span>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.marketplace}
                  onChange={event => setForm(prev => ({ ...prev, marketplace: event.target.value as YaldaCouponMarketplace }))}
                >
                  <option value="AMAZON">Amazon</option>
                  <option value="SHOPINO24">Shopino24</option>
                </select>
              </label>
              <label className="space-y-1 text-sm">
                <span>Offer</span>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.rewardKind}
                  onChange={event => {
                    const rewardKind = event.target.value as CouponFormState["rewardKind"];
                    const percentOff = rewardKind === "mandolineGift" ? "0" : rewardKind.includes("15") ? "15" : rewardKind.includes("10") ? "10" : "5";
                    setForm(prev => ({
                      ...prev,
                      rewardKind,
                      percentOff,
                      selectionWeight: defaultChanceWeight[rewardKind],
                    }));
                  }}
                >
                  {Object.entries(rewardLabels).map(([value, label]) => (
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
                <span>Win-chance weight</span>
                <input
                  required
                  type="number"
                  min="0"
                  max="100000"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.selectionWeight}
                  onChange={event => setForm(prev => ({ ...prev, selectionWeight: event.target.value }))}
                />
                <span className="block text-xs text-muted-foreground">
                  Relative chance among eligible codes across both marketplaces. A weight of 0 keeps the offer visible but prevents it from being awarded. If the same offer is entered for both marketplaces, split its total weight across those rows.
                </span>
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
                <span>Starts at (Amazon store local time, or Shopino24 Kabul time)</span>
                <input
                  type="datetime-local"
                  step="1"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.validFrom}
                  onChange={event => setForm(prev => ({ ...prev, validFrom: event.target.value }))}
                />
              </label>
              <label className="space-y-1 text-sm">
                <span>Expires at, exclusive (Amazon store local time, or Shopino24 Kabul time)</span>
                <input
                  type="datetime-local"
                  step="1"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.validUntil}
                  onChange={event => setForm(prev => ({ ...prev, validUntil: event.target.value }))}
                />
              </label>
            <p className="text-xs text-muted-foreground">
              Amazon dates use the visitor’s selected Amazon store timezone when available, and US Pacific if none is selected. Shopino24 dates use Kabul time. To include December 22 through 11:59:59 PM, set the expiry to December 23 at 12:00 AM.
            </p>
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
                Previous selections keep their original code, offer, marketplace, and validity dates in the result history.
              </p>
            ) : editing?.sample ? (
              <p className="text-xs text-muted-foreground">
                Replace the sample with a real code for the selected marketplace before activating it.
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
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-muted/70 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Marketplace</th>
                  <th className="px-4 py-3 font-medium">Offer</th>
                  <th className="px-4 py-3 font-medium">Win-chance weight</th>
                  <th className="px-4 py-3 font-medium">Selections</th>
                  <th className="px-4 py-3 font-medium">Validity (marketplace local time · end exclusive)</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Manage</th>
                </tr>
              </thead>
              <tbody>
                {coupons.data.map(coupon => (
                  <tr key={coupon.id} className="border-t border-border">
                    <td className="px-4 py-3 font-mono" dir="ltr">
                      {coupon.code ?? "Gift · no code"}
                      {coupon.sample && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-sans text-[11px] text-amber-900">Sample</span>}
                    </td>
                    <td className="px-4 py-3">{marketplaceLabels[coupon.marketplace]}</td>
                    <td className="px-4 py-3">{rewardLabels[coupon.rewardKind]}</td>
                    <td className="px-4 py-3">{coupon.selectionWeight}</td>
                    <td className="px-4 py-3">{coupon.selectionCount} / {coupon.maxSelections ?? "∞"}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatMarketTime(coupon.validFrom, "No start date")}
                      {" – "}
                      {formatMarketTime(coupon.validUntil, "No expiry", true)}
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
                        title="Delete coupon"
                        disabled={removeCoupon.isPending}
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
