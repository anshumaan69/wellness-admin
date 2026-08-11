"use client";

import React, { useState } from 'react';
import { 
  CmsArticle, 
  createCmsArticle, 
  updateCmsArticle, 
  deleteCmsArticle 
} from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { 
  FileText, 
  Plus, 
  Edit3, 
  Trash2, 
  Globe, 
  Search, 
  BookOpen, 
  HelpCircle, 
  FileCheck,
  CheckCircle,
  Tag
} from 'lucide-react';

interface CmsViewProps {
  articles: CmsArticle[];
  onRefresh: () => void;
}

export default function CmsView({ articles, onRefresh }: CmsViewProps) {
  const { toast } = useAuth();
  const [filter, setFilter] = useState<'all' | 'blog' | 'faq' | 'policy'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<CmsArticle | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content_type: 'blog' as 'blog' | 'faq' | 'policy',
    body: '',
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
  });

  const handleOpenCreate = () => {
    setEditingArticle(null);
    setFormData({
      title: '',
      slug: '',
      content_type: 'blog',
      body: '',
      meta_title: '',
      meta_description: '',
      meta_keywords: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (article: CmsArticle, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingArticle(article);
    setFormData({
      title: article.title,
      slug: article.slug,
      content_type: article.content_type,
      body: article.body,
      meta_title: article.meta_title || '',
      meta_description: article.meta_description || '',
      meta_keywords: article.meta_keywords || '',
    });
    setIsModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      title: val,
      slug: editingArticle ? prev.slug : val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingArticle) {
        const res = await updateCmsArticle(editingArticle.id, formData);
        if (res.success || res.id) {
          toast('CMS article updated successfully!', 'success');
          setIsModalOpen(false);
          onRefresh();
        } else {
          toast(res.message || 'Failed to update CMS article', 'error');
        }
      } else {
        const res = await createCmsArticle({
          contentType: formData.content_type,
          slug: formData.slug,
          title: formData.title,
          body: formData.body,
          metaTitle: formData.meta_title,
          metaDescription: formData.meta_description,
          metaKeywords: formData.meta_keywords,
        } as any);
        if (res.success || res.id) {
          toast('CMS content published successfully!', 'success');
          setIsModalOpen(false);
          onRefresh();
        } else {
          toast(res.message || 'Failed to create CMS content', 'error');
        }
      }
    } catch (err: any) {
      toast('Error saving CMS record', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this CMS content?')) return;
    setDeletingId(id);
    try {
      const res = await deleteCmsArticle(id);
      if (res.success || res.deleted) {
        toast('CMS content deleted', 'info');
        onRefresh();
      } else {
        toast(res.message || 'Failed to delete CMS content', 'error');
      }
    } catch (err: any) {
      toast('Network error deleting CMS record', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredArticles = articles.filter((a) => {
    if (filter !== 'all' && a.content_type !== filter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return a.title.toLowerCase().includes(q) || a.slug.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 p-8">
      {/* Top Bar with Create Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search articles by title or slug..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs text-slate-100"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 glass-panel p-1 rounded-xl">
            {[
              { id: 'all', label: 'All Content' },
              { id: 'blog', label: 'Blogs' },
              { id: 'faq', label: 'FAQs' },
              { id: 'policy', label: 'Policies' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === f.id
                    ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-medium text-xs transition-all shadow-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Content</span>
          </button>
        </div>
      </div>

      {/* Grid of Articles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArticles.length === 0 ? (
          <div className="col-span-full glass-panel rounded-2xl p-12 text-center text-slate-500">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <span>No CMS content published in this category yet</span>
          </div>
        ) : (
          filteredArticles.map((article) => {
            const isBlog = article.content_type === 'blog';
            const isFaq = article.content_type === 'faq';

            return (
              <div
                key={article.id}
                className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between space-y-4 relative group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${
                      isBlog ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-300' :
                      isFaq ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-300' :
                      'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                    }`}>
                      {isBlog ? <BookOpen className="w-3 h-3" /> : isFaq ? <HelpCircle className="w-3 h-3" /> : <FileCheck className="w-3 h-3" />}
                      <span>{article.content_type}</span>
                    </span>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleOpenEdit(article, e)}
                        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-indigo-300 transition-colors"
                        title="Edit Article"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(article.id, e)}
                        disabled={deletingId === article.id}
                        className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete Article"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h4 className="font-bold text-slate-100 text-sm tracking-tight line-clamp-2">
                    {article.title}
                  </h4>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {article.body}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span className="truncate max-w-[180px]">/{article.slug}</span>
                  <span>{article.created_at ? new Date(article.created_at).toLocaleDateString() : 'Active'}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Editor Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl glass-panel rounded-2xl border border-slate-800 p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <span>{editingArticle ? 'Edit CMS Article' : 'Create New CMS Content'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1 uppercase tracking-wider text-[10px]">
                    Content Type
                  </label>
                  <select
                    value={formData.content_type}
                    onChange={(e) => setFormData({ ...formData, content_type: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl glass-input text-slate-100"
                  >
                    <option value="blog">Blog Article</option>
                    <option value="faq">FAQ Entry</option>
                    <option value="policy">Legal Policy</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1 uppercase tracking-wider text-[10px]">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    required
                    placeholder="my-custom-article-slug"
                    className="w-full p-2.5 rounded-xl glass-input text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1 uppercase tracking-wider text-[10px]">
                  Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  required
                  placeholder="Article Headline or Question Title"
                  className="w-full p-2.5 rounded-xl glass-input text-slate-100 font-semibold text-sm"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1 uppercase tracking-wider text-[10px]">
                  Body Content
                </label>
                <textarea
                  rows={6}
                  value={formData.body}
                  onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                  required
                  placeholder="Write body content here..."
                  className="w-full p-2.5 rounded-xl glass-input text-slate-100 leading-relaxed font-sans"
                />
              </div>

              {/* SEO Meta Tags Accordion */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="text-slate-300 font-bold text-xs flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-emerald-400" />
                  <span>SEO Metadata (Search Engine Optimization)</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 text-[10px] mb-1">Meta Title</label>
                    <input
                      type="text"
                      value={formData.meta_title}
                      onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                      placeholder="SEO Title"
                      className="w-full p-2 rounded-lg glass-input text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] mb-1">Meta Keywords</label>
                    <input
                      type="text"
                      value={formData.meta_keywords}
                      onChange={(e) => setFormData({ ...formData, meta_keywords: e.target.value })}
                      placeholder="health, doctors, wellness"
                      className="w-full p-2 rounded-lg glass-input text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] mb-1">Meta Description</label>
                  <input
                    type="text"
                    value={formData.meta_description}
                    onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                    placeholder="Short description for Google search snippets..."
                    className="w-full p-2 rounded-lg glass-input text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-medium shadow-lg flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>{editingArticle ? 'Save Changes' : 'Publish Article'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
