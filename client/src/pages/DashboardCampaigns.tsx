import { ClipboardList, ExternalLink, Megaphone, Moon, Trophy, Utensils } from "lucide-react";

const campaignDashboards = [
  {
    name: "Yalda",
    description: "Manage wheel coupons and result email records.",
    path: "/dashboard/yalda",
    Icon: Moon,
  },
  {
    name: "Rayhana Table",
    description: "Review and manage community submissions.",
    path: "/dashboard/rayhana-table",
    Icon: Utensils,
  },
  {
    name: "Pre-launch Reservations",
    description: "Manage product reservation requests.",
    path: "/dashboard/pre-launch-reservations",
    Icon: ClipboardList,
  },
  {
    name: "World Cup Campaign",
    description: "Manage predictions, campaign settings and results.",
    path: "/dashboard/world-cup-campaign",
    Icon: Trophy,
  },
  {
    name: "Black Friday",
    description: "Manage the product catalog used by Black Friday offers.",
    path: "/dashboard/products",
    Icon: Megaphone,
  },
];

export default function DashboardCampaigns() {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-serif font-bold">Campaigns</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Open campaign management areas from one place.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Campaign dashboards">
        {campaignDashboards.map(({ name, description, path, Icon }) => (
          <article key={path} className="rounded-xl border border-border bg-background p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                Dashboard
              </span>
              <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-semibold">{name}</h3>
            <p className="mt-2 min-h-10 text-sm text-muted-foreground">
              {description}
            </p>
            <a
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              href={path}
            >
              Open dashboard <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        ))}
      </section>
    </div>
  );
}
