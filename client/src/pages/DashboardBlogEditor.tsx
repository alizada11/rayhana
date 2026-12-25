import {
  Suspense,
  lazy,
  useEffect,
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import { useLocation, useRoute } from "wouter";
import { ArrowLeft, Image as ImageIcon, Loader2, Plus, Star, X } from "lucide-react";
import { toast } from "sonner";
import MediaPicker from "@/components/MediaPicker";
import { useBlogBySlug, useBlogCategories, useCreateBlog, useUpdateBlog } from "@/hooks/useBlogs";

const BlogRichTextEditor = lazy(() => import("@/components/BlogRichTextEditor"));

const languages = ["en", "fa", "ps"] as const;
type Language = (typeof languages)[number];
type LocalizedText = Record<Language, string>;
const emptyLocalized = (): LocalizedText => ({ en: "", fa: "", ps: "" });
const languageNames: Record<Language, string> = {
  en: "English",
  fa: "فارسی",
  ps: "پښتو",
};

function EditorForm({ post }: { post?: any }) {
  const [, setLocation] = useLocation();
  const isEdit = Boolean(post);
  const createMutation = useCreateBlog();
  const updateMutation = useUpdateBlog();
  const [language, setLanguage] = useState<Language>("en");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState(post?.imageUrl ?? "");
  const [imagePreview, setImagePreview] = useState(post?.imageUrl ?? "");
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [title, setTitle] = useState<LocalizedText>({ ...emptyLocalized(), ...post?.title });
  const [excerpt, setExcerpt] = useState<LocalizedText>({ ...emptyLocalized(), ...post?.excerpt });
  const [content, setContent] = useState<LocalizedText>({ ...emptyLocalized(), ...post?.content });
  const [imageAlt, setImageAlt] = useState<LocalizedText>({ ...emptyLocalized(), ...post?.imageAlt });
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [authorName, setAuthorName] = useState(post?.authorName ?? "");
  const status = post?.status ?? "published";
  const [featured, setFeatured] = useState(Boolean(post?.featured));
  const [categories, setCategories] = useState<string[]>(post?.categories ?? []);
  const [tags, setTags] = useState<string[]>(post?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");
  const [submitError, setSubmitError] = useState("");
  const blogCategories = useBlogCategories();
  const apiBase = import.meta.env.VITE_API_URL?.replace("/api", "") || "";
  const resolveImageUrl = (url: string) =>
    /^(https?:|blob:|data:)/.test(url) ? url : `${apiBase}${url}`;

  useEffect(() => {
    if (!imagePreview.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const updateLocalized = (
    setter: Dispatch<SetStateAction<LocalizedText>>,
    value: string
  ) => setter(previous => ({ ...previous, [language]: value }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const nextStatus = submitter?.value === "draft" ? "draft" : "published";
    setSubmitError("");
    if (!imageFile && !imageUrl) {
      toast.error("Choose or upload a cover image first.");
      return;
    }
    if (languages.some(code => !title[code].trim() || !excerpt[code].trim() || !content[code].trim())) {
      toast.error("Add a title, excerpt, and content in English, Persian, and Pashto.");
      return;
    }
    const payload = new FormData();
    payload.append("title", JSON.stringify(title));
    payload.append("excerpt", JSON.stringify(excerpt));
    payload.append("content", JSON.stringify(content));
    payload.append("imageAlt", JSON.stringify(imageAlt));
    payload.append("categories", JSON.stringify(categories));
    payload.append("tags", JSON.stringify(tags));
    payload.append("slug", slug);
    payload.append("authorName", authorName);
    payload.append("status", nextStatus);
    payload.append("featured", String(featured));
    payload.append("imageUrl", imageUrl);
    if (imageFile) payload.append("image", imageFile);

    const onSuccess = () => {
      toast.success(isEdit ? "Blog post updated." : "Blog post created.");
      setLocation("/dashboard/blogs");
    };
    const onError = (error: unknown) => {
      const message = error instanceof Error ? error.message : "Could not save blog post.";
      setSubmitError(message);
      toast.error(message);
    };
    if (post) updateMutation.mutate({ id: post.id, data: payload }, { onSuccess, onError });
    else createMutation.mutate(payload, { onSuccess, onError });
  };

  const saving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => setLocation("/dashboard/blogs")}
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to blogs
          </button>
          <h1 className="text-2xl font-serif font-bold">
            {isEdit ? "Edit Blog Post" : "Add New Blog Post"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Write and review each language separately. One cover image can have a different alt text in each language.
          </p>
        </div>
      </div>

      <form id="blog-editor-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <main className="min-w-0 space-y-4">
            <div className="space-y-3">
              <input
                type="text"
                aria-label={`Post title · ${languageNames[language]}`}
                value={title[language]}
                onChange={event => updateLocalized(setTitle, event.target.value)}
                required
                dir={language === "en" ? "ltr" : "rtl"}
                className="w-full rounded-sm border border-border bg-card px-4 py-3 text-2xl placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder={`Add title · ${languageNames[language]}`}
              />
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground" dir="ltr">
                <span>Permalink:</span>
                <span className="truncate">{import.meta.env.VITE_BASE_URL || "https://rayhana.com"}/blog/</span>
                <input
                  aria-label="Post slug"
                  value={slug}
                  onChange={event => setSlug(event.target.value)}
                  placeholder="auto-generated-from-title"
                  className="min-w-48 flex-1 border-b border-dashed border-border bg-transparent px-1 py-0.5 text-primary focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <section className="border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-3 py-2">
                <div>
                  <p className="text-sm font-semibold">Article content</p>
                  <p className="text-xs text-muted-foreground">Choose a language to edit its version.</p>
                </div>
                <div className="flex border-b border-border" role="tablist" aria-label="Blog language">
                  {languages.map(code => (
                    <button
                      key={code}
                      type="button"
                      role="tab"
                      aria-selected={language === code}
                      onClick={() => setLanguage(code)}
                      className={`border-b-2 px-3 py-2 text-sm font-medium ${language === code ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                    >
                      {languageNames[code]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-4 p-3 sm:p-4" role="tabpanel" lang={language} dir={language === "en" ? "ltr" : "rtl"}>
                <div className="space-y-2">
                  <span className="text-sm font-medium">Article · {languageNames[language]}</span>
                  <Suspense
                    fallback={
                      <div className="min-h-[180px] rounded-lg border border-dashed border-border/60 bg-muted/40 p-4 text-sm text-muted-foreground">
                        Loading editor...
                      </div>
                    }
                  >
                    <BlogRichTextEditor
                      value={content[language]}
                      onChange={value => updateLocalized(setContent, value)}
                      placeholder={`Write the ${languageNames[language]} article…`}
                      imageAltPrompt={`Alt text for this image in ${languageNames[language]}`}
                      imageAltLabel={`Image alt text · ${languageNames[language]}`}
                    />
                  </Suspense>
                </div>
                <label className="block space-y-2 border-t border-border pt-4">
                  <span className="text-sm font-medium">Excerpt · {languageNames[language]}</span>
                  <textarea
                    value={excerpt[language]}
                    onChange={event => updateLocalized(setExcerpt, event.target.value)}
                    rows={3}
                    required
                    className="w-full resize-y rounded-sm border border-border bg-background px-3 py-2.5"
                    placeholder="A short summary for the blog list"
                  />
                </label>
              </div>
            </section>
          </main>

          <aside className="space-y-4">
            <section className="space-y-4 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Publish</h2>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs capitalize text-muted-foreground">{status}</span>
              </div>
              <label className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm">
                <input type="checkbox" checked={featured} onChange={event => setFeatured(event.target.checked)} className="h-4 w-4 accent-primary" />
                <span className="inline-flex items-center gap-2"><Star className="h-4 w-4" /> Mark as featured</span>
              </label>
              <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
                <button type="button" onClick={() => setLocation("/dashboard/blogs")} className="rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-muted/50">Cancel</button>
                <button type="submit" name="status" value="draft" disabled={saving} className="rounded-lg border border-border px-3 py-2.5 text-sm font-medium hover:bg-muted/50 disabled:opacity-60">
                  {saving ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Save draft"}
                </button>
              </div>
              <button type="submit" name="status" value="published" disabled={saving} className="w-full rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
                {saving ? "Saving…" : isEdit && status === "published" ? "Update" : "Publish"}
              </button>
              {submitError && <p role="alert" className="text-sm text-destructive">{submitError}</p>}
            </section>

            <section className="space-y-3 rounded-xl border border-border bg-card p-4">
              <h2 className="font-semibold">Featured image</h2>
              {imagePreview ? (
                <img src={resolveImageUrl(imagePreview)} alt={imageAlt[language] || title[language] || "Cover preview"} className="aspect-video w-full rounded-lg border border-border object-cover" />
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">No image selected</div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted/50">
                  <ImageIcon className="h-4 w-4" /> Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={event => {
                      const file = event.target.files?.[0] ?? null;
                      if (!file) return;
                      setImageFile(file);
                      setImageUrl("");
                      setImagePreview(URL.createObjectURL(file));
                      event.target.value = "";
                    }}
                  />
                </label>
                <button type="button" onClick={() => setMediaPickerOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-2 py-2 text-sm hover:bg-muted/50">
                  <ImageIcon className="h-4 w-4" /> Media Library
                </button>
              </div>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Alt text · {languageNames[language]}</span>
                <input value={imageAlt[language]} onChange={event => updateLocalized(setImageAlt, event.target.value)} dir={language === "en" ? "ltr" : "rtl"} className="w-full rounded-lg border border-border bg-background px-3 py-2" placeholder="Describe the featured image" />
              </label>
            </section>

            <section className="space-y-3 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Categories</h2><a href="/dashboard/blog-categories" className="text-xs font-medium text-primary hover:underline">Manage</a></div>
              {blogCategories.isLoading ? <p className="text-sm text-muted-foreground">Loading categories…</p> : blogCategories.isError ? <p className="text-sm text-destructive">Could not load categories.</p> : blogCategories.data?.length ? <div className="max-h-52 space-y-2 overflow-y-auto">
                {blogCategories.data.map(category => (
                  <label key={category.slug} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={categories.includes(category.slug)} onChange={event => setCategories(previous => event.target.checked ? [...previous, category.slug] : previous.filter(item => item !== category.slug))} className="h-4 w-4 accent-primary" />
                    {category.name[language] || category.name.en || category.slug}
                  </label>
                ))}
              </div> : <p className="text-sm text-muted-foreground">No categories yet.</p>}
            </section>

            <section className="space-y-3 rounded-xl border border-border bg-card p-4">
              <h2 className="font-semibold">Tags</h2>
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs">{tag}<button type="button" onClick={() => setTags(previous => previous.filter(item => item !== tag))} aria-label={`Remove ${tag}`}><X className="h-3 w-3" /></button></span>)}
              </div>
              <div className="flex gap-2">
                <input value={tagDraft} onChange={event => setTagDraft(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); const values = tagDraft.split(",").map(item => item.trim()).filter(Boolean); setTags(previous => [...new Set([...previous, ...values])]); setTagDraft(""); } }} className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm" placeholder="Add tags, comma separated" />
                <button type="button" onClick={() => { const values = tagDraft.split(",").map(item => item.trim()).filter(Boolean); setTags(previous => [...new Set([...previous, ...values])]); setTagDraft(""); }} className="rounded-lg border border-border px-3 hover:bg-muted/50" aria-label="Add tags"><Plus className="h-4 w-4" /></button>
              </div>
            </section>

            <section className="space-y-3 rounded-xl border border-border bg-card p-4">
              <h2 className="font-semibold">Post settings</h2>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Author</span>
                <input value={authorName} onChange={event => setAuthorName(event.target.value)} placeholder="Rayhana Kitchen" className="w-full rounded-lg border border-border bg-background px-3 py-2" />
              </label>
            </section>
          </aside>
        </div>
      </form>
      <MediaPicker
        open={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={url => {
          setImageUrl(url);
          setImagePreview(url);
          setImageFile(null);
          setMediaPickerOpen(false);
        }}
      />
    </div>
  );
}

export default function DashboardBlogEditor() {
  const [isEdit, params] = useRoute("/dashboard/blogs/:id/edit");
  const postId = isEdit ? params?.id : undefined;
  const postQuery = useBlogBySlug(postId);

  if (postId && postQuery.isLoading) {
    return <div className="py-16 text-center text-muted-foreground">Loading blog post…</div>;
  }
  if (postId && (postQuery.isError || !postQuery.data)) {
    return <div role="alert" className="rounded-lg border border-destructive/30 p-5 text-destructive">Could not load this blog post.</div>;
  }
  return <EditorForm key={postQuery.data?.id ?? "new-blog-post"} post={postQuery.data} />;
}
