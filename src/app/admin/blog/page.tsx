"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { adminBlogSchema } from "@/lib/schemas";
import type { BlogPost, BlogPostSummary } from "@/types";
import { useAdmin, hasMinRole } from "@/context/AdminContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/card";

type BlogFormValues = z.infer<typeof adminBlogSchema>;

export default function AdminBlogPage() {
  const { user } = useAdmin();
  const qc = useQueryClient();
  const canDelete = hasMinRole(user, "admin");
  const [msg, setMsg] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: ["admin-blog-list"],
    queryFn: () =>
      apiRequest<{ ok: boolean; posts: BlogPostSummary[] }>("/api/admin/blog", {
        includeCredentials: true
      })
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<BlogFormValues>({
    resolver: zodResolver(adminBlogSchema),
    defaultValues: {
      slug: "",
      lang: "en",
      category: "Guides",
      is_published: true,
      title: "",
      excerpt: "",
      meta_description: "",
      content_markdown: ""
    }
  });

  const saveMutation = useMutation({
    mutationFn: (v: BlogFormValues) =>
      apiRequest("/api/admin/blog", {
        method: "POST",
        includeCredentials: true,
        body: JSON.stringify(v)
      }),
    onSuccess: (_, v) => {
      setMsg(`Saved article "${v.slug}".`);
      qc.invalidateQueries({ queryKey: ["admin-blog-list"] });
    },
    onError: (err) => setMsg(err instanceof Error ? err.message : "Save failed.")
  });

  const deleteMutation = useMutation({
    mutationFn: (slug: string) =>
      apiRequest(`/api/admin/blog/${encodeURIComponent(slug)}`, {
        method: "DELETE",
        includeCredentials: true
      }),
    onSuccess: (_, slug) => {
      setMsg(`Deleted article "${slug}".`);
      qc.invalidateQueries({ queryKey: ["admin-blog-list"] });
    },
    onError: (err) => setMsg(err instanceof Error ? err.message : "Delete failed.")
  });

  async function loadForEdit(slug: string) {
    try {
      const data = await apiRequest<{ ok: boolean; post: BlogPost }>(
        `/api/admin/blog/${encodeURIComponent(slug)}`,
        { includeCredentials: true }
      );
      reset({
        slug: data.post.slug,
        lang: data.post.lang,
        category: data.post.category,
        is_published: Boolean(data.post.is_published),
        title: data.post.title,
        excerpt: data.post.excerpt,
        meta_description: data.post.meta_description,
        content_markdown: data.post.content_markdown
      });
      setMsg(`Loaded "${slug}" into editor.`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not load post.");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-green">Blog Content Management</h1>

      {msg ? (
        <div className="rounded-lg bg-brand-green-soft text-brand-green px-3.5 py-2 text-xs font-medium">{msg}</div>
      ) : null}

      <form
        onSubmit={handleSubmit((v) => saveMutation.mutate(v))}
        className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm space-y-4"
        noValidate
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <Label htmlFor="bl-slug">Slug</Label>
            <Input id="bl-slug" placeholder="how-to-store-nattu-sakkarai" {...register("slug")} />
            {errors.slug ? <p className="text-[11px] text-[#b42318]">{errors.slug.message}</p> : null}
          </div>
          <div>
            <Label htmlFor="bl-lang">Language</Label>
            <Select id="bl-lang" {...register("lang")}>
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="bl-cat">Category</Label>
            <Input id="bl-cat" {...register("category")} />
          </div>
          <div className="flex items-end pb-2">
            <label className="text-sm flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register("is_published")} />
              Published
            </label>
          </div>
        </div>
        <div>
          <Label htmlFor="bl-title">Title</Label>
          <Input id="bl-title" {...register("title")} />
          {errors.title ? <p className="text-[11px] text-[#b42318]">{errors.title.message}</p> : null}
        </div>
        <div>
          <Label htmlFor="bl-exc">Excerpt / Meta Description</Label>
          <Input id="bl-exc" {...register("excerpt")} />
          {errors.excerpt ? <p className="text-[11px] text-[#b42318]">{errors.excerpt.message}</p> : null}
        </div>
        <div>
          <Label htmlFor="bl-body">Markdown Content</Label>
          <Textarea id="bl-body" rows={8} {...register("content_markdown")} />
          {errors.content_markdown ? <p className="text-[11px] text-[#b42318]">{errors.content_markdown.message}</p> : null}
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending ? "Saving..." : "Save Article"}
          </Button>
          <Button type="button" variant="outline" onClick={() => reset()}>
            Clear Form
          </Button>
        </div>
      </form>

      <div className="rounded-2xl border border-brand-border bg-white overflow-x-auto shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-brand-cream text-brand-brown text-xs">
            <tr>
              <th className="text-left p-3">Title</th>
              <th className="text-left p-3">Slug</th>
              <th className="text-left p-3">Lang</th>
              <th className="text-left p-3">Status</th>
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {(listQuery.data?.posts || []).map((p) => (
              <tr key={p.slug}>
                <td className="p-3 font-medium">{p.title}</td>
                <td className="p-3 text-xs text-brand-muted">{p.slug}</td>
                <td className="p-3 text-xs uppercase">{p.lang}</td>
                <td className="p-3">
                  <Badge variant={p.is_published ? "success" : "outline"}>
                    {p.is_published ? "Published" : "Draft"}
                  </Badge>
                </td>
                <td className="p-3 text-right whitespace-nowrap space-x-1">
                  <Button size="sm" variant="outline" onClick={() => loadForEdit(p.slug)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  {canDelete ? (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (window.confirm(`Delete "${p.slug}"?`)) {
                          deleteMutation.mutate(p.slug);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
