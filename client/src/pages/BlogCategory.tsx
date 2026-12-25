import { useEffect, useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, ArrowRight, Calendar, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBlogCategories, useBlogs } from "@/hooks/useBlogs";
import SeoTags from "@/components/SeoTags";

export default function BlogCategory() {
  const [, params] = useRoute("/blog/category/:slug");
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language.split("-")[0] || "en") as "en" | "fa" | "ps";
  const isRTL = currentLang === "fa" || currentLang === "ps";
  const [page, setPage] = useState(1);
  const pageSize = 9;
  const slug = params?.slug ?? "";
  const categoryQuery = useBlogCategories();
  const category = categoryQuery.data?.find(item => item.slug === slug);
  const postsQuery = useBlogs({ page, limit: pageSize, category: slug }, { enabled: Boolean(slug) });
  const posts = useMemo(() => postsQuery.data?.items ?? [], [postsQuery.data]);
  const totalPages = postsQuery.data?.totalPages ?? 1;
  const apiBase = import.meta.env.VITE_API_URL?.replace("/api", "") || "";
  const resolveImageUrl = (url?: string) => !url ? "" : url.startsWith("http") ? url : `${apiBase}${url}`;
  const categoryName = category?.name?.[currentLang] || category?.name?.en || slug;
  const description = category?.description?.[currentLang] || category?.description?.en || "";
  const seoTitle = category?.seoTitle?.[currentLang] || categoryName;
  const seoDescription = category?.seoDescription?.[currentLang] || description;
  const isLoading = categoryQuery.isLoading || postsQuery.isLoading;

  useEffect(() => {
    setPage(1);
  }, [slug]);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  if (!isLoading && !category) {
    return <div className="min-h-screen bg-background px-4 pt-28 text-center"><h1 className="mb-4 font-serif text-3xl font-bold">Category not found</h1><Link href="/blog" className="text-primary hover:underline">{t("blog.back", "Back to Blog")}</Link></div>;
  }

  return (
    <div className="min-h-screen bg-background pb-16 pt-24">
      {category && <SeoTags pageKey={`blog-category-${category.slug}`} title={seoTitle} description={seoDescription} url={`${import.meta.env.VITE_BASE_URL || ""}/blog/category/${category.slug}`} />}
      <div className="container mx-auto px-4">
        <Link href="/blog" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className={`h-4 w-4 ${isRTL ? "rotate-180" : ""}`} /> {t("blog.back", "Back to Blog")}
        </Link>
        <header className="mb-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-primary">{t("blog.category", "Category")}</p>
          <h1 className="font-serif text-4xl font-bold text-primary md:text-5xl">{categoryName}</h1>
          {description && <p className="mx-auto mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{description}</p>}
        </header>

        {isLoading && <div className="py-12 text-center text-muted-foreground">{t("common.loading", "Loading stories...")}</div>}
        {!isLoading && posts.length === 0 && <div className="py-12 text-center text-muted-foreground">No posts in this category yet.</div>}
        {!isLoading && posts.length > 0 && <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post: any) => {
            const title = post.title?.[currentLang] || post.title?.en || "";
            const excerpt = post.excerpt?.[currentLang] || post.excerpt?.en || "";
            return <Link key={post.id} href={`/blog/${post.slug}`}>
              <Card className="group h-full cursor-pointer overflow-hidden border-none bg-card/50 transition-shadow hover:shadow-lg">
                <div className="h-64 overflow-hidden"><img loading="lazy" src={resolveImageUrl(post.imageUrl)} alt={post.imageAlt?.[currentLang] || title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                <CardHeader>
                  <div className="mb-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-4 w-4" />{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}</span>
                    <span className="inline-flex items-center gap-1"><User className="h-4 w-4" />{post.authorName || post.user?.name || "Rayhana"}</span>
                  </div>
                  <CardTitle className="font-serif text-xl leading-tight group-hover:text-primary">{title}</CardTitle>
                </CardHeader>
                <CardContent><p className="line-clamp-3 leading-relaxed text-muted-foreground">{excerpt}</p></CardContent>
              </Card>
            </Link>;
          })}
        </div>}

        {totalPages > 1 && <div className="mt-12 flex items-center justify-center gap-2">
          <button onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page === 1} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 disabled:opacity-50"><ArrowLeft className="h-4 w-4" /> Previous</button>
          <span className="px-3 text-sm text-muted-foreground">{page} / {totalPages}</span>
          <button onClick={() => setPage(value => Math.min(totalPages, value + 1))} disabled={page === totalPages} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 disabled:opacity-50">Next <ArrowRight className="h-4 w-4" /></button>
        </div>}
      </div>
    </div>
  );
}
