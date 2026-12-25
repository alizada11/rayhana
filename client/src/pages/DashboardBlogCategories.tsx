import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  useBlogCategories,
  useCreateBlogCategory,
  useDeleteBlogCategory,
  useUpdateBlogCategory,
} from "@/hooks/useBlogs";
import type { BlogCategory, LocalizedBlogText } from "@/lib/api";

const languages = ["en", "fa", "ps"] as const;
type Language = (typeof languages)[number];
const languageNames: Record<Language, string> = { en: "English", fa: "فارسی", ps: "پښتو" };
const emptyLocalized = (): LocalizedBlogText => ({ en: "", fa: "", ps: "" });
const emptyCategory = (): BlogCategory => ({
  slug: "",
  name: emptyLocalized(),
  description: emptyLocalized(),
  seoTitle: emptyLocalized(),
  seoDescription: emptyLocalized(),
  focusKeyphrase: emptyLocalized(),
});

function CategoryEditor({
  category,
  onCancel,
  onSave,
  saving,
}: {
  category: BlogCategory;
  onCancel: () => void;
  onSave: (category: BlogCategory) => void;
  saving: boolean;
}) {
  const [draft, setDraft] = useState(category);
  const [language, setLanguage] = useState<Language>("en");
  const [showSeo, setShowSeo] = useState(false);
  const isEditing = Boolean(category.slug);

  useEffect(() => {
    setDraft(category);
    setLanguage("en");
    setShowSeo(false);
  }, [category]);

  const updateLocalized = (field: keyof Omit<BlogCategory, "slug">, value: string) => {
    setDraft(previous => ({ ...previous, [field]: { ...previous[field], [language]: value } }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (languages.some(code => !draft.name[code].trim())) {
      toast.error("Add a category name in English, Persian, and Pashto.");
      return;
    }
    if (!draft.slug.trim()) {
      toast.error("Add an English URL slug.");
      return;
    }
    onSave(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{isEditing ? "Edit category" : "Add category"}</h2>
          <p className="text-sm text-muted-foreground">Names, descriptions, and search snippets can be written separately for each language.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-border px-3 py-2 text-sm">Cancel</button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save category
          </button>
        </div>
      </div>

      <div className="flex gap-1 rounded-lg bg-muted/60 p-1" role="tablist" aria-label="Category language">
        {languages.map(code => <button key={code} type="button" role="tab" aria-selected={language === code} onClick={() => setLanguage(code)} className={`rounded-md px-3 py-2 text-sm font-medium ${language === code ? "bg-card shadow-sm" : "text-muted-foreground"}`}>{languageNames[code]}</button>)}
      </div>

      <div className="grid gap-4 md:grid-cols-2" role="tabpanel" lang={language} dir={language === "en" ? "ltr" : "rtl"}>
        <label className="space-y-1.5 text-sm md:col-span-2">
          <span className="font-medium">Category name · {languageNames[language]}</span>
          <input required value={draft.name[language]} onChange={event => updateLocalized("name", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5" placeholder={`Name in ${languageNames[language]}`} />
        </label>
        <label className="space-y-1.5 text-sm md:col-span-2">
          <span className="font-medium">Description · {languageNames[language]}</span>
          <textarea rows={4} value={draft.description[language]} onChange={event => updateLocalized("description", event.target.value)} className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5" placeholder="Describe the posts in this category" />
        </label>
      </div>

      <label className="block max-w-xl space-y-1.5 text-sm">
        <span className="font-medium">URL slug</span>
        <input dir="ltr" value={draft.slug} onChange={event => setDraft(previous => ({ ...previous, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") }))} className="w-full rounded-lg border border-border bg-background px-3 py-2.5" placeholder="category-name" />
        <span className="block text-xs text-muted-foreground">Use English letters, numbers, and hyphens. Changing a slug updates existing post assignments.</span>
      </label>

      <div className="rounded-lg border border-border">
        <button type="button" aria-expanded={showSeo} onClick={() => setShowSeo(value => !value)} className="flex w-full items-center justify-between px-4 py-3 text-left font-semibold">
          <span>Search appearance · {languageNames[language]}</span><span className="text-sm font-normal text-muted-foreground">{showSeo ? "Hide" : "Edit SEO"}</span>
        </button>
        {showSeo && <div className="space-y-4 border-t border-border p-4">
          <div className="rounded-lg bg-muted/40 p-3" dir="ltr">
            <p className="truncate text-sm font-medium text-blue-700">{draft.seoTitle[language] || draft.name[language] || "Category name"}</p>
            <p className="truncate text-xs text-emerald-700">rayhana.com/blog/category/{draft.slug || "category-name"}</p>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{draft.seoDescription[language] || draft.description[language] || "Add a search description for this category."}</p>
          </div>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">SEO title</span>
            <input maxLength={70} value={draft.seoTitle[language]} onChange={event => updateLocalized("seoTitle", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2" placeholder={draft.name[language] || "Category name"} />
            <span className="text-xs text-muted-foreground">{draft.seoTitle[language].length}/70 characters</span>
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Meta description</span>
            <textarea maxLength={160} rows={3} value={draft.seoDescription[language]} onChange={event => updateLocalized("seoDescription", event.target.value)} className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2" placeholder={draft.description[language] || "Describe this category for search results"} />
            <span className="text-xs text-muted-foreground">{draft.seoDescription[language].length}/160 characters</span>
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Focus keyphrase</span>
            <input value={draft.focusKeyphrase[language]} onChange={event => updateLocalized("focusKeyphrase", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2" placeholder="Primary phrase for this category" />
          </label>
        </div>}
      </div>
    </form>
  );
}

export default function DashboardBlogCategories() {
  const { data: categories = [], isLoading, isError } = useBlogCategories();
  const createMutation = useCreateBlogCategory();
  const updateMutation = useUpdateBlogCategory();
  const deleteMutation = useDeleteBlogCategory();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const selected = useMemo(() => categories.find(category => category.slug === selectedSlug), [categories, selectedSlug]);
  const isNew = selectedSlug === "__new__";

  const saveCategory = (category: BlogCategory) => {
    const onSuccess = () => {
      toast.success(selected ? "Category updated." : "Category added.");
      setSelectedSlug(null);
    };
    const onError = (error: unknown) => toast.error(error instanceof Error ? error.message : "Could not save category.");
    if (selected) updateMutation.mutate({ currentSlug: selected.slug, category }, { onSuccess, onError });
    else createMutation.mutate(category, { onSuccess, onError });
  };

  const removeCategory = (category: BlogCategory) => {
    if (!window.confirm(`Delete “${category.name.en}”? Posts assigned to it will become uncategorized.`)) return;
    deleteMutation.mutate(category.slug, {
      onSuccess: () => {
        toast.success("Category deleted.");
        if (selectedSlug === category.slug) setSelectedSlug(null);
      },
      onError: error => toast.error(error instanceof Error ? error.message : "Could not delete category."),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/dashboard/blogs" className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to blogs</Link>
          <h1 className="text-2xl font-serif font-bold">Blog categories</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage translated category details and search snippets.</p>
        </div>
        <button type="button" onClick={() => setSelectedSlug("__new__")} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /> Add category</button>
      </div>

      {(selected || isNew) && <CategoryEditor key={selected?.slug ?? "new-category"} category={selected ?? emptyCategory()} onCancel={() => setSelectedSlug(null)} onSave={saveCategory} saving={createMutation.isPending || updateMutation.isPending} />}

      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4"><h2 className="font-semibold">All categories</h2></div>
        {isLoading ? <p className="p-6 text-sm text-muted-foreground">Loading categories…</p> : isError ? <p role="alert" className="p-6 text-sm text-destructive">Could not load categories.</p> : categories.length === 0 ? <p className="p-6 text-sm text-muted-foreground">No categories yet. Add one to organize blog posts.</p> : (
          <div className="divide-y divide-border">
            {categories.map(category => <div key={category.slug} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0"><p className="font-medium">{category.name.en}</p><p className="truncate text-sm text-muted-foreground">{category.name.fa} · {category.name.ps}</p><p className="mt-1 text-xs text-muted-foreground">/{category.slug}{category.focusKeyphrase.en ? ` · Keyphrase: ${category.focusKeyphrase.en}` : ""}</p></div>
              <div className="flex gap-2"><button type="button" onClick={() => setSelectedSlug(category.slug)} className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted/50">Edit</button><button type="button" disabled={deleteMutation.isPending} onClick={() => removeCategory(category)} aria-label={`Delete ${category.name.en}`} className="rounded-lg border border-border p-2 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button></div>
            </div>)}
          </div>
        )}
      </section>
    </div>
  );
}
