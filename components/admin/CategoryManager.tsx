"use client";

import { useState } from "react";
import type { CategoryRead } from "@/types/api";
import { ApiError } from "@/lib/api";
import {
  createCategory,
  deleteCategory,
  reorderCategories,
  updateCategory,
} from "@/lib/admin-api";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { guessCategoryIcon, isBundledCategoryIcon } from "@/lib/category-icons";
import Image from "next/image";

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError && typeof err.detail === "string") return err.detail;
  return fallback;
}

function CategoryEditRow({
  category,
  onSaved,
  onDeleted,
  onCancel,
}: {
  category: CategoryRead;
  onSaved: (updated: CategoryRead) => void;
  onDeleted: (id: number) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description ?? "");
  const [iconUrl, setIconUrl] = useState(category.icon_url ?? "");
  const [iconIsAuto, setIconIsAuto] = useState(isBundledCategoryIcon(category.icon_url ?? ""));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (iconIsAuto) setIconUrl(guessCategoryIcon(value) ?? "");
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const updated = await updateCategory(category.id, {
        name,
        description: description || null,
        icon_url: iconUrl || undefined,
      });
      onSaved(updated);
    } catch (err) {
      setError(errorMessage(err, "Could not save changes."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${category.name}"? This cannot be undone.`)) return;
    setSaving(true);
    setError(null);
    try {
      await deleteCategory(category.id);
      onDeleted(category.id);
    } catch (err) {
      setError(errorMessage(err, "Could not delete category."));
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-primary bg-surface p-4">
      {error && <p className="mb-3 text-sm text-danger">{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center gap-2">
          {iconUrl && (
            <Image
              src={iconUrl}
              alt=""
              width={56}
              height={56}
              unoptimized={isBundledCategoryIcon(iconUrl)}
              className="h-14 w-14 rounded-full object-cover"
            />
          )}
          <ImageUploader
            label="Category icon"
            onUploaded={(url) => {
              setIconUrl(url);
              setIconIsAuto(false);
            }}
          />
          {iconIsAuto && iconUrl && (
            <p className="text-center text-[11px] text-muted-foreground">
              Suggested from name — upload to replace
            </p>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Category name"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={2}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !name || !iconUrl}
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-full border border-border px-4 py-1.5 text-sm font-medium"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={saving}
          className="ml-auto rounded-full border border-danger px-4 py-1.5 text-sm font-medium text-danger hover:bg-danger/10"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

function NewCategoryForm({ onCreated }: { onCreated: (c: CategoryRead) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [iconUrl, setIconUrl] = useState("");
  const [iconIsAuto, setIconIsAuto] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (iconIsAuto) setIconUrl(guessCategoryIcon(value) ?? "");
  }

  async function handleCreate() {
    setSaving(true);
    setError(null);
    try {
      const created = await createCategory({
        name,
        description: description || null,
        icon_url: iconUrl,
      });
      onCreated(created);
      setName("");
      setDescription("");
      setIconUrl("");
      setIconIsAuto(true);
    } catch (err) {
      setError(errorMessage(err, "Could not create category."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-border bg-surface-muted p-4">
      <h3 className="mb-3 text-sm font-semibold text-foreground">
        Add a category
      </h3>
      {error && <p className="mb-3 text-sm text-danger">{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center gap-2">
          {iconUrl && (
            <Image
              src={iconUrl}
              alt=""
              width={56}
              height={56}
              unoptimized={isBundledCategoryIcon(iconUrl)}
              className="h-14 w-14 rounded-full object-cover"
            />
          )}
          <ImageUploader
            label="New category icon"
            onUploaded={(url) => {
              setIconUrl(url);
              setIconIsAuto(false);
            }}
          />
          {iconIsAuto && iconUrl && (
            <p className="text-center text-[11px] text-muted-foreground">
              Suggested from name — upload to replace
            </p>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Category name"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={2}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        An icon is required before a category can be created — we suggest one from the name, or you can upload your own.
      </p>
      <button
        type="button"
        onClick={handleCreate}
        disabled={saving || !name || !iconUrl}
        className="mt-3 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
      >
        {saving ? "Creating…" : "Create category"}
      </button>
    </div>
  );
}

export function CategoryManager({
  initialCategories,
}: {
  initialCategories: CategoryRead[];
}) {
  const [categories, setCategories] = useState(
    [...initialCategories].sort((a, b) => a.display_order - b.display_order),
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [reorderError, setReorderError] = useState<string | null>(null);

  async function moveCategory(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    [next[index], next[target]] = [next[target], next[index]];
    const withOrders = next.map((c, i) => ({ ...c, display_order: i }));
    setCategories(withOrders);
    setReorderError(null);
    try {
      await reorderCategories(
        withOrders.map((c) => ({ id: c.id, display_order: c.display_order })),
      );
    } catch (err) {
      setReorderError(errorMessage(err, "Could not save the new order."));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {reorderError && <p className="text-sm text-danger">{reorderError}</p>}

      {categories.length === 0 && (
        <p className="text-sm text-muted-foreground">No categories yet.</p>
      )}

      {categories.map((category, index) =>
        editingId === category.id ? (
          <CategoryEditRow
            key={category.id}
            category={category}
            onCancel={() => setEditingId(null)}
            onSaved={(updated) => {
              setCategories((prev) =>
                prev.map((c) => (c.id === updated.id ? updated : c)),
              );
              setEditingId(null);
            }}
            onDeleted={(id) => {
              setCategories((prev) => prev.filter((c) => c.id !== id));
              setEditingId(null);
            }}
          />
        ) : (
          <div
            key={category.id}
            className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4"
          >
            {category.icon_url && (
              <Image
                src={category.icon_url}
                alt=""
                width={48}
                height={48}
                unoptimized={isBundledCategoryIcon(category.icon_url)}
                className="h-12 w-12 rounded-full object-cover"
              />
            )}
            <div className="flex-1">
              <p className="font-semibold text-foreground">{category.name}</p>
              <p className="text-xs text-muted-foreground">/{category.slug}</p>
            </div>
            <div className="flex items-center gap-1 text-sm">
              <button
                type="button"
                onClick={() => moveCategory(index, -1)}
                disabled={index === 0}
                className="rounded border border-border px-2 py-1 disabled:opacity-30"
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveCategory(index, 1)}
                disabled={index === categories.length - 1}
                className="rounded border border-border px-2 py-1 disabled:opacity-30"
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => setEditingId(category.id)}
                className="ml-2 rounded-full border border-border px-4 py-1.5 font-medium hover:border-primary hover:text-primary"
              >
                Edit
              </button>
            </div>
          </div>
        ),
      )}

      <NewCategoryForm
        onCreated={(created) => setCategories((prev) => [...prev, created])}
      />
    </div>
  );
}
