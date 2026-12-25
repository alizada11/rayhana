// import { pgTable, text,jsonb, timestamp, uuid } from "drizzle-orm/pg-core";
import {
  boolean,
  check,
  integer,
  jsonb,
  pgTable,
  pgEnum,
  index,
  uniqueIndex,
  text,
  timestamp,
  uuid,
  foreignKey,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const userRoleEnum = pgEnum("user_role", ["admin", "guest"]);
export const galleryStatusEnum = pgEnum("gallery_status", [
  "pending",
  "approved",
  "rejected",
]);

export const contactStatusEnum = pgEnum("contact_status", ["new", "resolved"]);
export const preLaunchReservationStatusEnum = pgEnum(
  "pre_launch_reservation_status",
  ["pending", "contacted", "completed"]
);
export const worldCupSemiFinalOneTeamEnum = pgEnum(
  "world_cup_semi_final_one_team",
  ["FRANCE", "SPAIN"]
);
export const worldCupSemiFinalTwoTeamEnum = pgEnum(
  "world_cup_semi_final_two_team",
  ["ENGLAND", "ARGENTINA"]
);
export const worldCupWinnerStatusEnum = pgEnum("world_cup_winner_status", [
  "PENDING",
  "FIRST",
  "SECOND",
  "THIRD",
  "DISCOUNT",
  "NOT_WINNER",
]);
export const worldCupFinalStatusEnum = pgEnum("world_cup_final_status", [
  "COMING_SOON",
  "OPEN",
  "CLOSED",
  "RESULTS",
]);
export const worldCupFinalChampionEnum = pgEnum("world_cup_final_champion", [
  "TEAM_A",
  "TEAM_B",
]);
export const worldCupLotteryCriterionEnum = pgEnum(
  "world_cup_lottery_criterion",
  ["ALL_VALID", "CORRECT_ONLY", "NON_PRIZE"]
);

export const newsletterSubscriptions = pgTable("newsletter_subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  country: text("country"),
  ip: text("ip"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const yaldaWheelEmailResults = pgTable(
  "yalda_wheel_email_results",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    requestId: uuid("request_id").notNull(),
    email: text("email").notNull(),
    result: text("result").notNull(),
    selectionId: uuid("selection_id"),
    language: text("language").notNull(),
    marketingConsent: boolean("marketing_consent").notNull().default(false),
    deliveryStatus: text("delivery_status").notNull().default("pending"),
    sentAt: timestamp("sent_at", { mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  table => ({
    selectionUnique: uniqueIndex("yalda_wheel_email_results_selection_unique").on(
      table.selectionId
    ),
    requestIdUnique: uniqueIndex(
      "yalda_wheel_email_results_request_id_unique"
    ).on(table.requestId),
    createdAtIndex: index("yalda_wheel_email_results_created_at_idx").on(
      table.createdAt
    ),
    statusCheck: check(
      "yalda_wheel_email_results_status_check",
      sql`${table.deliveryStatus} IN ('pending', 'sent', 'failed')`
    ),
    languageCheck: check(
      "yalda_wheel_email_results_language_check",
      sql`${table.language} IN ('en', 'fa', 'ps')`
    ),
    resultCheck: check(
      "yalda_wheel_email_results_result_check",
      sql`${table.result} IN ('both5', 'both10', 'pot15', 'mandolineGift', 'pot5', 'mandoline5', 'pot10', 'mandoline10', 'single15', 'combo15', 'pot5Extra')`
    ),
  })
);

export const yaldaRewardCoupons = pgTable(
  "yalda_reward_coupons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code"),
    rewardKind: text("reward_kind").notNull(),
    market: text("market").notNull().default("GLOBAL"),
    marketplace: text("marketplace").notNull().default("AMAZON"),
    percentOff: integer("percent_off").notNull(),
    selectionWeight: integer("selection_weight").notNull().default(1),
    maxSelections: integer("max_selections"),
    selectionCount: integer("selection_count").notNull().default(0),
    active: boolean("active").notNull().default(false),
    sample: boolean("sample").notNull().default(false),
    validFrom: timestamp("valid_from", { withTimezone: true, mode: "date" }),
    validUntil: timestamp("valid_until", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  table => ({
    marketplaceKindCodeUnique: uniqueIndex("yalda_reward_coupons_market_kind_code_unique").on(
      table.marketplace,
      table.rewardKind,
      table.code
    ),
    activeIdx: index("yalda_reward_coupons_active_idx").on(
      table.active,
      table.market,
      table.rewardKind
    ),
    rewardKindCheck: check(
      "yalda_reward_coupons_kind_check",
      sql`${table.rewardKind} IN ('both5', 'both10', 'pot15', 'mandolineGift', 'pot5', 'mandoline5', 'pot10', 'mandoline10', 'single15', 'combo15', 'pot5Extra')`
    ),
    marketCheck: check(
      "yalda_reward_coupons_market_check",
      sql`${table.market} = 'GLOBAL'`
    ),
    marketplaceCheck: check(
      "yalda_reward_coupons_marketplace_check",
      sql`${table.marketplace} IN ('AMAZON', 'SHOPINO24')`
    ),
    discountCheck: check(
      "yalda_reward_coupons_discount_check",
      sql`${table.percentOff} IN (0, 5, 10, 15)`
    ),
    weightCheck: check(
      "yalda_reward_coupons_weight_check",
      sql`${table.selectionWeight} >= 0 AND ${table.selectionCount} >= 0 AND (${table.maxSelections} IS NULL OR ${table.maxSelections} > 0)`
    ),
    samplesInactive: check(
      "yalda_reward_coupons_sample_inactive_check",
      sql`NOT (${table.sample} AND ${table.active})`
    ),
    codeCheck: check(
      "yalda_reward_coupons_code_check",
      sql`(${table.rewardKind} = 'mandolineGift' AND ${table.code} IS NULL) OR (${table.rewardKind} <> 'mandolineGift' AND ${table.code} IS NOT NULL)`
    ),
  })
);

export const yaldaCouponDataMigrations = pgTable("yalda_coupon_data_migrations", {
  migrationKey: text("migration_key").primaryKey(),
  appliedAt: timestamp("applied_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

export const yaldaRewardSelections = pgTable(
  "yalda_reward_selections",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    requestId: uuid("request_id").notNull(),
    couponId: uuid("coupon_id").references(() => yaldaRewardCoupons.id, {
      onDelete: "set null",
    }),
    codeSnapshot: text("code_snapshot"),
    rewardKindSnapshot: text("reward_kind_snapshot").notNull(),
    marketSnapshot: text("market_snapshot").notNull(),
    marketplaceSnapshot: text("marketplace_snapshot").notNull().default("AMAZON"),
    percentOffSnapshot: integer("percent_off_snapshot").notNull(),
    validFromSnapshot: timestamp("valid_from_snapshot", { withTimezone: true, mode: "date" }),
    validUntilSnapshot: timestamp("valid_until_snapshot", { withTimezone: true, mode: "date" }),
    selectedAt: timestamp("selected_at", { mode: "date" }).notNull().defaultNow(),
  },
  table => ({
    requestUnique: uniqueIndex("yalda_reward_selections_request_unique").on(
      table.requestId
    ),
    couponIdx: index("yalda_reward_selections_coupon_idx").on(table.couponId),
    selectedIdx: index("yalda_reward_selections_selected_idx").on(table.selectedAt),
    codeCheck: check(
      "yalda_reward_selections_code_check",
      sql`(${table.rewardKindSnapshot} = 'mandolineGift' AND ${table.codeSnapshot} IS NULL) OR (${table.rewardKindSnapshot} <> 'mandolineGift' AND ${table.codeSnapshot} IS NOT NULL)`
    ),
    marketplaceCheck: check(
      "yalda_reward_selections_marketplace_check",
      sql`${table.marketplaceSnapshot} IN ('AMAZON', 'SHOPINO24')`
    ),
  })
);

export const yaldaWheelSettings = pgTable(
  "yalda_wheel_settings",
  {
    id: integer("id").primaryKey(),
    maxSpinsPerIp: integer("max_spins_per_ip").notNull().default(1),
    ipHashSecret: text("ip_hash_secret").notNull(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  table => ({
    singletonCheck: check("yalda_wheel_settings_singleton_check", sql`${table.id} = 1`),
    spinLimitCheck: check(
      "yalda_wheel_settings_spin_limit_check",
      sql`${table.maxSpinsPerIp} BETWEEN 1 AND 1000`
    ),
  })
);

export const yaldaWheelIpSpinCounts = pgTable(
  "yalda_wheel_ip_spin_counts",
  {
    ipHash: text("ip_hash").primaryKey(),
    spinsUsed: integer("spins_used").notNull().default(0),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  table => ({
    spinsUsedCheck: check(
      "yalda_wheel_ip_spin_counts_used_check",
      sql`${table.spinsUsed} >= 0`
    ),
  })
);

export const blogStatusEnum = pgEnum("blog_status", ["draft", "published"]);

export const users = pgTable("users", {
  id: text("id").primaryKey(), // clerkId
  email: text("email").notNull().unique(),
  name: text("name"),
  imageUrl: text("image_url"),
  passwordHash: text("password_hash"),
  emailVerifiedAt: timestamp("email_verified_at", { mode: "date" }),
  role: userRoleEnum("role").notNull().default("guest"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  // updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const authSessions = pgTable("auth_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  userAgent: text("user_agent"),
  ip: text("ip"),
  expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  revoked: boolean("revoked").notNull().default(false),
});

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const emailVerificationTokens = pgTable("email_verification_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const oauthAccounts = pgTable(
  "oauth_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    provider: text("provider").notNull(), // e.g., google, facebook
    providerUserId: text("provider_user_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    expiresAt: timestamp("expires_at", { mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  table => ({
    providerUserUnique: uniqueIndex("oauth_provider_user_unique").on(
      table.provider,
      table.providerUserId
    ),
  })
);

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Localized fields: { en: string, fa: string, ps: string }
  title: jsonb("title").$type<Record<string, string>>().notNull(),
  description: jsonb("description").$type<Record<string, string>>().notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url").notNull(),
  productUrl: text("product_url"),
  amazonCaUrl: text("amazon_ca_url"),
  amazonAuUrl: text("amazon_au_url"),
  shopino24Url: text("shopino24_url"),
  rating: integer("rating").notNull().default(5),
  sizes: jsonb("sizes").$type<number[]>().notNull().default([]),
  colors: jsonb("colors").$type<string[]>().notNull().default([]),
  // Size -> price mapping, e.g. { "7": 24.99, "9": 29.99 }
  prices: jsonb("prices").$type<Record<string, number>>().notNull().default({}),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const preLaunchReservations = pgTable(
  "pre_launch_reservations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    productSize: text("product_size").notNull(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    whatsapp: text("whatsapp").notNull(),
    region: text("region").notNull(),
    userId: text("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    status: preLaunchReservationStatusEnum("status")
      .notNull()
      .default("pending"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  table => ({
    uniqueEmailProductSize: uniqueIndex(
      "pre_launch_reservations_email_product_size_unique"
    ).on(table.email, table.productId, table.productSize),
  })
);

export const worldCupPredictions = pgTable(
  "world_cup_predictions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    country: text("country").notNull(),
    franceSpainAdvances: worldCupSemiFinalOneTeamEnum(
      "france_spain_advances"
    ),
    franceSpainFranceScore: integer("france_spain_france_score"),
    franceSpainSpainScore: integer("france_spain_spain_score"),
    englandArgentinaAdvances:
      worldCupSemiFinalTwoTeamEnum("england_argentina_advances").notNull(),
    englandArgentinaEnglandScore: integer(
      "england_argentina_england_score"
    ).notNull(),
    englandArgentinaArgentinaScore: integer(
      "england_argentina_argentina_score"
    ).notNull(),
    winnerStatus: worldCupWinnerStatusEnum("winner_status")
      .notNull()
      .default("PENDING"),
    acceptedTermsAt: timestamp("accepted_terms_at", { mode: "date" })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  table => ({
    emailUnique: uniqueIndex("world_cup_predictions_email_unique").on(
      table.email
    ),
  })
);

export const worldCupCampaignSettings = pgTable("world_cup_campaign_settings", {
  id: integer("id").primaryKey().default(1),
  finalTeamA: text("final_team_a"),
  finalTeamB: text("final_team_b"),
  finalDeadline: timestamp("final_deadline", { mode: "date" }),
  finalStatus: worldCupFinalStatusEnum("final_status")
    .notNull()
    .default("COMING_SOON"),
  semiFinalFranceScore: integer("semi_final_france_score"),
  semiFinalSpainScore: integer("semi_final_spain_score"),
  semiFinalEnglandScore: integer("semi_final_england_score"),
  semiFinalArgentinaScore: integer("semi_final_argentina_score"),
  finalResultAScore: integer("final_result_a_score"),
  finalResultBScore: integer("final_result_b_score"),
  finalChampion: worldCupFinalChampionEnum("final_champion"),
  publicWinnersVisible: boolean("public_winners_visible")
    .notNull()
    .default(false),
  updatedBy: text("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const worldCupFinalPredictions = pgTable("world_cup_final_predictions", {
  id: uuid("id").defaultRandom().primaryKey(),
  predictionId: uuid("prediction_id")
    .notNull()
    .references(() => worldCupPredictions.id, { onDelete: "cascade" }),
  teamAScore: integer("team_a_score").notNull(),
  teamBScore: integer("team_b_score").notNull(),
  champion: worldCupFinalChampionEnum("champion").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}, table => ({
  predictionUnique: uniqueIndex("world_cup_final_prediction_unique").on(
    table.predictionId
  ),
}));

export const anonymousCommunityResponses = pgTable(
  "anonymous_community_responses",
  {
    id: uuid("id").primaryKey(),
    memory: text("memory").notNull(),
    safety: boolean("safety").notNull(),
    recipe: text("recipe").notNull(),
    vote: text("vote").notNull(),
    pattern: text("pattern"),
    submittedAt: timestamp("submitted_at", { mode: "date" })
      .notNull()
      .defaultNow(),
  },
  table => ({
    memoryCheck: check(
      "anonymous_community_responses_memory_check",
      sql`${table.memory} in ('qabili', 'rice', 'other', 'skip')`
    ),
    safetyCheck: check(
      "anonymous_community_responses_safety_check",
      sql`${table.safety} = true`
    ),
    recipeCheck: check(
      "anonymous_community_responses_recipe_check",
      sql`${table.recipe} in ('qabili', 'rice', 'suggestion')`
    ),
    voteCheck: check(
      "anonymous_community_responses_vote_check",
      sql`${table.vote} in ('yes', 'no', 'unsure')`
    ),
    patternCheck: check(
      "anonymous_community_responses_pattern_check",
      sql`${table.pattern} is null or ${table.pattern} in ('simple', 'carpet')`
    ),
  })
);

export const worldCupLotteryDraws = pgTable("world_cup_lottery_draws", {
  id: uuid("id").defaultRandom().primaryKey(),
  criterion: worldCupLotteryCriterionEnum("criterion").notNull(),
  winnerCount: integer("winner_count").notNull(),
  eligibleCount: integer("eligible_count").notNull(),
  eligibleSnapshot: text("eligible_snapshot").notNull(),
  auditSeed: text("audit_seed").notNull(),
  auditHash: text("audit_hash").notNull(),
  executedBy: text("executed_by")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  published: boolean("published").notNull().default(false),
  executedAt: timestamp("executed_at", { mode: "date" }).notNull().defaultNow(),
});

export const worldCupLotteryWinners = pgTable("world_cup_lottery_winners", {
  id: uuid("id").defaultRandom().primaryKey(),
  drawId: uuid("draw_id")
    .notNull()
    .references(() => worldCupLotteryDraws.id, { onDelete: "cascade" }),
  predictionId: uuid("prediction_id")
    .notNull()
    .references(() => worldCupPredictions.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const productReviews = pgTable("product_reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  author: text("author").notNull(),
  text: jsonb("text").$type<Record<string, string>>().notNull(),
  rating: integer("rating").notNull().default(5),
  verified: boolean("verified").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const comments = pgTable("comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  content: text("content").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const blogPosts = pgTable("blog_posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: jsonb("title").$type<Record<string, string>>().notNull(),
  excerpt: jsonb("excerpt").$type<Record<string, string>>().notNull(),
  content: jsonb("content").$type<Record<string, string>>().notNull(),
  imageUrl: text("image_url").notNull(),
  imageAlt: jsonb("image_alt")
    .$type<Record<string, string>>()
    .notNull()
    .default({ en: "", fa: "", ps: "" }),
  categories: jsonb("categories").$type<string[]>().notNull().default([]),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  authorName: text("author_name"),
  featured: boolean("featured").notNull().default(false),
  status: blogStatusEnum("status").notNull().default("published"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  publishedAt: timestamp("published_at", { mode: "date" })
    .notNull()
    .defaultNow(),
});

export const blogCategories = pgTable("blog_categories", {
  slug: text("slug").primaryKey(),
  name: jsonb("name").$type<Record<string, string>>().notNull(),
  description: jsonb("description").$type<Record<string, string>>().notNull().default({ en: "", fa: "", ps: "" }),
  seoTitle: jsonb("seo_title").$type<Record<string, string>>().notNull().default({ en: "", fa: "", ps: "" }),
  seoDescription: jsonb("seo_description").$type<Record<string, string>>().notNull().default({ en: "", fa: "", ps: "" }),
  focusKeyphrase: jsonb("focus_keyphrase").$type<Record<string, string>>().notNull().default({ en: "", fa: "", ps: "" }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const blogComments = pgTable(
  "blog_comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    content: text("content").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    blogId: uuid("blog_id")
      .notNull()
      .references(() => blogPosts.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    approved: boolean("approved").notNull().default(false),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  table => ({
    parentFk: foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
    }).onDelete("cascade"),
  })
);

export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  data: jsonb("data").$type<Record<string, any>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  url: text("url").notNull(),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  width: integer("width"),
  height: integer("height"),
  altText: text("alt_text"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject"),
  message: text("message").notNull(),
  status: contactStatusEnum("status").notNull().default("new"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const gallerySubmissions = pgTable("gallery_submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  imageUrl: text("image_url").notNull(),
  dishName: text("dish_name").notNull(),
  description: text("description"),
  status: galleryStatusEnum("status").notNull().default("pending"),
  likesCount: integer("likes_count").notNull().default(0),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const galleryLikes = pgTable(
  "gallery_likes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    submissionId: uuid("submission_id")
      .notNull()
      .references(() => gallerySubmissions.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  table => ({
    uniqueSubmissionUser: uniqueIndex("gallery_like_unique").on(
      table.submissionId,
      table.userId
    ),
  })
);

// 🔴 Relations define how tables connect to each other. This enables Drizzle's query API
// 🔴 to automatically join related data when using `with: { relationName: true }`

// 🔴 Users Relations: A user can have many products and many comments
// 🔴 `many()` means one user can have multiple related records

export const usersRelations = relations(users, ({ many }) => ({
  products: many(products), // 🔴 One user → many products
  preLaunchReservations: many(preLaunchReservations),
  comments: many(comments), // 🔴 One user → many comments
  blogPosts: many(blogPosts),
  blogComments: many(blogComments),
  mediaAssets: many(mediaAssets),
  gallerySubmissions: many(gallerySubmissions),
}));

// Products Relations: a product belongs to one user and can have many comments
// `one()` means a single related record, `many()` means multiple related records

export const productsRelations = relations(products, ({ one, many }) => ({
  comments: many(comments),
  reviews: many(productReviews),
  preLaunchReservations: many(preLaunchReservations),
  // `fields` = the foreign key column in THIS table (products.userId)
  // `references` = the primary key column in the RELATED table (users.id)
  user: one(users, { fields: [products.userId], references: [users.id] }), // one product → one user
}));

export const preLaunchReservationsRelations = relations(
  preLaunchReservations,
  ({ one }) => ({
    product: one(products, {
      fields: [preLaunchReservations.productId],
      references: [products.id],
    }),
    user: one(users, {
      fields: [preLaunchReservations.userId],
      references: [users.id],
    }),
  })
);

// Comments Relations: A comment belongs to one user and one product
export const commentsRelations = relations(comments, ({ one }) => ({
  // `comments.userId` is the foreign key,  `users.id` is the primary key
  user: one(users, { fields: [comments.userId], references: [users.id] }), // One comment → one user
  // `comments.productId` is the foreign key,  `products.id` is the primary key
  product: one(products, {
    fields: [comments.productId],
    references: [products.id],
  }), // One comment → one product
}));

export const productReviewsRelations = relations(productReviews, ({ one }) => ({
  product: one(products, {
    fields: [productReviews.productId],
    references: [products.id],
  }),
}));

export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  user: one(users, { fields: [blogPosts.userId], references: [users.id] }),
  comments: many(blogComments),
}));

export const blogCommentsRelations = relations(
  blogComments,
  ({ one, many }) => ({
    user: one(users, { fields: [blogComments.userId], references: [users.id] }),
    blog: one(blogPosts, {
      fields: [blogComments.blogId],
      references: [blogPosts.id],
    }),
    parent: one(blogComments, {
      fields: [blogComments.parentId],
      references: [blogComments.id],
      relationName: "commentChildren",
    }),
    replies: many(blogComments, { relationName: "commentChildren" }),
  })
);

export const mediaAssetsRelations = relations(mediaAssets, ({ one }) => ({
  user: one(users, { fields: [mediaAssets.userId], references: [users.id] }),
}));

export const gallerySubmissionsRelations = relations(
  gallerySubmissions,
  ({ one, many }) => ({
    user: one(users, {
      fields: [gallerySubmissions.userId],
      references: [users.id],
    }),
    likes: many(galleryLikes),
  })
);

export const galleryLikesRelations = relations(galleryLikes, ({ one }) => ({
  submission: one(gallerySubmissions, {
    fields: [galleryLikes.submissionId],
    references: [gallerySubmissions.id],
  }),
  user: one(users, {
    fields: [galleryLikes.userId],
    references: [users.id],
  }),
}));

// Type inference
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type PreLaunchReservation = typeof preLaunchReservations.$inferSelect;
export type NewPreLaunchReservation = typeof preLaunchReservations.$inferInsert;
export type WorldCupPrediction = typeof worldCupPredictions.$inferSelect;
export type NewWorldCupPrediction = typeof worldCupPredictions.$inferInsert;
export type WorldCupCampaignSettings =
  typeof worldCupCampaignSettings.$inferSelect;
export type NewWorldCupCampaignSettings =
  typeof worldCupCampaignSettings.$inferInsert;
export type WorldCupFinalPrediction =
  typeof worldCupFinalPredictions.$inferSelect;
export type NewWorldCupFinalPrediction =
  typeof worldCupFinalPredictions.$inferInsert;
export type WorldCupLotteryDraw = typeof worldCupLotteryDraws.$inferSelect;
export type NewWorldCupLotteryDraw = typeof worldCupLotteryDraws.$inferInsert;
export type WorldCupLotteryWinner =
  typeof worldCupLotteryWinners.$inferSelect;
export type NewWorldCupLotteryWinner =
  typeof worldCupLotteryWinners.$inferInsert;
export type ProductReview = typeof productReviews.$inferSelect;
export type NewProductReview = typeof productReviews.$inferInsert;

export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;

export type BlogPost = typeof blogPosts.$inferSelect;
export type NewBlogPost = typeof blogPosts.$inferInsert;

export type BlogComment = typeof blogComments.$inferSelect;
export type NewBlogComment = typeof blogComments.$inferInsert;

export type SiteContent = typeof siteContent.$inferSelect;
export type NewSiteContent = typeof siteContent.$inferInsert;

export type MediaAsset = typeof mediaAssets.$inferSelect;
export type NewMediaAsset = typeof mediaAssets.$inferInsert;

export type GallerySubmission = typeof gallerySubmissions.$inferSelect;
export type NewGallerySubmission = typeof gallerySubmissions.$inferInsert;

export type GalleryLike = typeof galleryLikes.$inferSelect;
export type NewGalleryLike = typeof galleryLikes.$inferInsert;

export type NewsletterSubscription =
  typeof newsletterSubscriptions.$inferSelect;
export type NewNewsletterSubscription =
  typeof newsletterSubscriptions.$inferInsert;
export type YaldaWheelEmailResult =
  typeof yaldaWheelEmailResults.$inferSelect;
export type NewYaldaWheelEmailResult =
  typeof yaldaWheelEmailResults.$inferInsert;
export type YaldaRewardCoupon = typeof yaldaRewardCoupons.$inferSelect;
export type NewYaldaRewardCoupon = typeof yaldaRewardCoupons.$inferInsert;
export type YaldaRewardSelection = typeof yaldaRewardSelections.$inferSelect;
export type NewYaldaRewardSelection = typeof yaldaRewardSelections.$inferInsert;

export type ContactMessage = typeof contactMessages.$inferSelect;
export type NewContactMessage = typeof contactMessages.$inferInsert;

export type AuthSession = typeof authSessions.$inferSelect;
export type NewAuthSession = typeof authSessions.$inferInsert;

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type NewPasswordResetToken = typeof passwordResetTokens.$inferInsert;

export type EmailVerificationToken =
  typeof emailVerificationTokens.$inferSelect;
export type NewEmailVerificationToken =
  typeof emailVerificationTokens.$inferInsert;

export type OauthAccount = typeof oauthAccounts.$inferSelect;
export type NewOauthAccount = typeof oauthAccounts.$inferInsert;
