import { useState, useEffect } from 'react';
import { ObjectivesApi } from '@/api/objectives';
import { ApiError, type ObjectiveItem } from '@/types/api';
import { text } from '@/lib/normalize';
import { LocalizedFields } from '@/components/forms/LocalizedFields';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmModal } from '@/components/modals/ConfirmModal';
import { useToast } from '@/context/ToastContext';
import { Compass, Plus, Edit2, Trash2, X } from 'lucide-react';

export function Objectives() {
  const toast = useToast();
  const [objectives, setObjectives] = useState<ObjectiveItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ObjectiveItem | null>(null);
  const [category, setCategory] = useState<'General' | 'Official' | 'Main' | 'Specific'>('General');
  const [title, setTitle] = useState({ en: '', om: '', am: '', ar: '', fr: '' });
  const [description, setDescription] = useState({ en: '', om: '', am: '', ar: '', fr: '' });
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deletingItem, setDeletingItem] = useState<ObjectiveItem | null>(null);

  const fetchObjectives = async () => {
    try {
      setLoading(true);
      const res = await ObjectivesApi.list();
      setObjectives(Array.isArray(res) ? res : []);
    } catch {
      toast.error('Failed to load objectives');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchObjectives();
  }, []);

  const openCreate = () => {
    setEditingItem(null);
    setCategory('General');
    setTitle({ en: '', om: '', am: '', ar: '', fr: '' });
    setDescription({ en: '', om: '', am: '', ar: '', fr: '' });
    setModalOpen(true);
  };

  const openEdit = (obj: ObjectiveItem) => {
    setEditingItem(obj);
    setCategory(obj.category);
    const t: any = obj.title;
    setTitle({
      en: typeof t === 'string' ? t : text(t?.en) || text(t),
      om: typeof t === 'object' ? text(t?.om) : '',
      am: typeof t === 'object' ? text(t?.am) : '',
      ar: typeof t === 'object' ? text(t?.ar) : '',
      fr: typeof t === 'object' ? text(t?.fr) : '',
    });
    const d: any = obj.description;
    setDescription({
      en: typeof d === 'string' ? d : text(d?.en),
      om: typeof d === 'object' ? text(d?.om) : '',
      am: typeof d === 'object' ? text(d?.am) : '',
      ar: typeof d === 'object' ? text(d?.ar) : '',
      fr: typeof d === 'object' ? text(d?.fr) : '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    const missing = (['en','om','am'] as const).filter((lang) => !title[lang]?.trim() || !description[lang]?.trim());
    if (missing.length) {
      toast.error(`Objective title and description are required in: ${missing.map((x) => x.toUpperCase()).join(', ')}`);
      return;
    }
    try {
      setSaving(true);
      if (editingItem) {
        await ObjectivesApi.update(editingItem.id, { category, title, description });
        toast.success('Objective statement updated.');
      } else {
        await ObjectivesApi.create({
          category,
          order: objectives.length + 1,
          title,
          description,
        });
        toast.success('New objective added.');
      }
      setModalOpen(false);
      fetchObjectives();
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setFieldErrors(err.fields);
        return;
      }
      toast.error('Failed to save objective');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    try {
      await ObjectivesApi.delete(deletingItem.id);
      toast.success('Objective statement removed.');
      setDeletingItem(null);
      fetchObjectives();
    } catch {
      toast.error('Failed to delete objective');
    }
  };

  const categories = ['General', 'Official', 'Main', 'Specific'] as const;

  const getTitle = (obj: ObjectiveItem) => {
    const t: any = obj.title;
    if (typeof t === 'string') return t;
    return text(t?.en) || text(t);
  };
  const getTitleOm = (obj: ObjectiveItem) => {
    const t: any = obj.title;
    return typeof t === 'object' ? text(t?.om) : '';
  };
  const getTitleAm = (obj: ObjectiveItem) => {
    const t: any = obj.title;
    return typeof t === 'object' ? text(t?.am) : '';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#103f34]" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Association Objectives &amp; Mandates
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Grouped by legal constitution: General, Official, Main, and Specific Objectives.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#103f34] text-white hover:bg-[#246b55] transition-colors shadow-2xs"
        >
          <Plus className="w-4 h-4 text-[#b49a5a]" />
          <span>Add Objective</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Retrieving objectives..." />
      ) : (
        <div className="space-y-6">
          {categories.map((cat) => {
            const list = objectives.filter((o) => o.category === cat);
            if (list.length === 0) return null;

            return (
              <div
                key={cat}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden"
              >
                <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    {cat} Objectives ({list.length})
                  </h3>
                </div>

                <div className="divide-y divide-slate-100">
                  {list.map((obj, i) => (
                    <div
                      key={obj.id}
                      className="p-4 flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors text-xs"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-[#246b55]/10 text-[#103f34] font-bold text-2xs flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <div className="space-y-1">
                          <p className="font-semibold text-slate-900 leading-relaxed">
                            {getTitle(obj) || '(untitled)'}
                          </p>
                          {getTitleOm(obj) && (
                            <p className="text-slate-600 font-medium">{getTitleOm(obj)}</p>
                          )}
                          {getTitleAm(obj) && (
                            <p className="text-slate-500">{getTitleAm(obj)}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => openEdit(obj)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingItem(obj)}
                          className="p-1.5 text-red-500 hover:text-red-700 rounded-md hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                {editingItem ? 'Edit Objective' : 'New Objective Statement'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Objective Classification
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                >
                  <option value="General">General Objective</option>
                  <option value="Official">Official Mandate</option>
                  <option value="Main">Main Association Objective</option>
                  <option value="Specific">Specific Operational Objective</option>
                </select>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                  {category === 'General' && 'Shown as the main overall-purpose statement in the Objectives section of the public About page.'}
                  {category === 'Official' && 'Shown in the Statutory Mandate list on the public About page. Use for formal duties and responsibilities.'}
                  {category === 'Main' && 'Shown in the Main Association Objectives section on the public About page. Use for the association’s central strategic objectives.'}
                  {category === 'Specific' && 'Shown in the expandable How We Deliver list on the public About page. Use for individual operational actions.'}
                </p>
                {fieldErrors.category && <p className="text-2xs text-red-600 mt-1">{fieldErrors.category}</p>}
              </div>

              <div>
                <LocalizedFields
                  label="Objective Statement"
                  value={title}
                  onChange={setTitle}
                  multiline={true}
                  rows={3}
                  required={true}
                />
                {(fieldErrors.title || fieldErrors['title.en']) && (
                  <p className="text-2xs text-red-600 mt-1">{fieldErrors.title || fieldErrors['title.en']}</p>
                )}
              </div>

              <div>
                <LocalizedFields
                  label="Description (shown on the public About page)"
                  value={description}
                  onChange={setDescription}
                  multiline={true}
                  rows={3}
                  required={true}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 rounded-lg bg-[#103f34] text-white font-semibold hover:bg-[#246b55] transition-colors"
                >
                  {saving ? 'Saving...' : 'Save Objective'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingItem && (
        <ConfirmModal
          isOpen={true}
          title="Delete Objective Statement?"
          message="Are you sure you want to delete this constitutional objective from the records?"
          confirmLabel="Delete Objective"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingItem(null)}
        />
      )}
    </div>
  );
}