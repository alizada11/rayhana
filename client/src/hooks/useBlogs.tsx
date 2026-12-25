import {
  useMutation,
  useQuery,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";
import {
  createBlogPost,
  deleteBlogPost,
  getBlogPostBySlug,
  getBlogPosts,
  updateBlogPost,
  getBlogComments,
  getAllBlogComments,
  createBlogComment,
  updateBlogComment,
  deleteBlogComment,
  approveBlogComment,
  getBlogCategories,
  createBlogCategory,
  updateBlogCategory,
  deleteBlogCategory,
  type BlogListParams,
  type BlogCategory,
} from "@/lib/api";

export type ID = string | number;

export interface BlogPost {
  id: ID;
  slug: string;
  [key: string]: any;
}

export interface BlogListResult {
  items: BlogPost[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UpdateBlogPostVariables {
  id: ID;
  data: FormData;
}

export interface BlogComment {
  id: ID;
  [key: string]: any;
}

export interface BlogCommentInput {
  blogId: ID;
  content: string;
  website?: string;
  parentId?: ID;
}

export interface UpdateBlogCommentVariables {
  blogId: ID;
  commentId: ID;
  content: string;
}

export interface DeleteBlogCommentVariables {
  blogId: ID;
  commentId: ID;
}

export const useBlogCategories = () => useQuery<BlogCategory[]>({
  queryKey: ["blogCategories"],
  queryFn: getBlogCategories,
});

export const useCreateBlogCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBlogCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["blogCategories"] }),
  });
};

export const useUpdateBlogCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBlogCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogCategories"] });
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
  });
};

export const useDeleteBlogCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBlogCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogCategories"] });
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
  });
};

export const useBlogs = (
  params: BlogListParams,
  options?: {
    enabled?: boolean;
    initialData?: BlogListResult;
    placeholderData?: BlogListResult;
  }
) => {
  return useQuery<BlogListResult>({
    queryKey: ["blogs", params],
    queryFn: () => getBlogPosts(params),
    enabled: options?.enabled ?? true,
    initialData: options?.initialData,
    placeholderData: options?.placeholderData,
  });
};

export const useBlogBySlug = (slug?: ID) => {
  return useQuery<BlogPost>({
    queryKey: ["blog", slug],
    queryFn: () => getBlogPostBySlug(slug as ID),
    enabled: Boolean(slug),
  });
};

export const useCreateBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBlogPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
  });
};

export const useUpdateBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBlogPost,
    onSuccess: (_, variables: UpdateBlogPostVariables) => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
      queryClient.invalidateQueries({ queryKey: ["blog", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["blog"] });
    },
  });
};

export const useDeleteBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBlogPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
  });
};

export const useBlogComments = (blogId?: ID) => {
  return useQuery<BlogComment[]>({
    queryKey: ["blogComments", blogId],
    queryFn: () => getBlogComments(blogId as ID),
    enabled: Boolean(blogId),
  });
};

export const useAllBlogComments = () => {
  return useInfiniteQuery<{ items: BlogComment[]; nextCursor: string | null }>({
    queryKey: ["blogComments", "admin"],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      getAllBlogComments({
        cursor: (pageParam as string | null | undefined) ?? null,
        limit: 20,
      }),
    getNextPageParam: last => last.nextCursor,
  });
};

export const useCreateBlogComment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBlogComment,
    onSuccess: (_, variables: BlogCommentInput) => {
      queryClient.invalidateQueries({
        queryKey: ["blogComments", variables.blogId],
      });
    },
  });
};

export const useUpdateBlogComment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBlogComment,
    onSuccess: (_, variables: UpdateBlogCommentVariables) => {
      queryClient.invalidateQueries({
        queryKey: ["blogComments", variables.blogId],
      });
    },
  });
};

export const useDeleteBlogComment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBlogComment,
    onSuccess: (_, variables: DeleteBlogCommentVariables) => {
      queryClient.invalidateQueries({
        queryKey: ["blogComments", variables.blogId],
      });
      queryClient.invalidateQueries({ queryKey: ["blogComments", "admin"] });
    },
  });
};

export const useApproveBlogComment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveBlogComment,
    onSuccess: (_, variables: { blogId: ID; commentId: ID }) => {
      queryClient.invalidateQueries({
        queryKey: ["blogComments", variables.blogId],
      });
      queryClient.invalidateQueries({ queryKey: ["blogComments", "admin"] });
    },
  });
};
