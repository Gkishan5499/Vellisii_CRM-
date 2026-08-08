import React, { useState } from 'react';
import { Volume2, Pin, Plus, Trash2, Calendar, Tag, Filter, CheckCircle2, Megaphone } from 'lucide-react';
import { Announcement } from '../types';

interface AnnouncementsViewProps {
  announcements: Announcement[];
  onCreateAnnouncement: (ancData: Omit<Announcement, 'id' | 'createdAt'>) => void;
  onDeleteAnnouncement: (id: string) => void;
  onTogglePinAnnouncement: (id: string) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const AnnouncementsView: React.FC<AnnouncementsViewProps> = ({
  announcements,
  onCreateAnnouncement,
  onDeleteAnnouncement,
  onTogglePinAnnouncement,
  showToast
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'Academic' | 'Events' | 'Administrative' | 'Urgent'>('Academic');
  const [targetAudience, setTargetAudience] = useState<'Students' | 'Teachers' | 'Employees' | 'All'>('All');
  const [isPinned, setIsPinned] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      showToast('Validation Error', 'Title and announcement content are required.', 'error');
      return;
    }

    onCreateAnnouncement({
      title,
      content,
      category,
      targetAudience,
      isPinned,
      postedBy: 'Super Admin'
    });

    setTitle('');
    setContent('');
    setIsPinned(false);
    setIsModalOpen(false);
    showToast('Announcement Published', 'Campus-wide announcement bulletin broadcasted.', 'success');
  };

  const filteredAnnouncements = announcements.filter((a) =>
    selectedCategory === 'All' || a.category === selectedCategory
  );

  const pinnedList = filteredAnnouncements.filter((a) => a.isPinned);
  const regularList = filteredAnnouncements.filter((a) => !a.isPinned);

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'Urgent':
        return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'Events':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Administrative':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-600 font-bold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider mb-2">
            <Volume2 className="w-3.5 h-3.5" />
            Campus Broadcast Bulletin Board
          </div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">Institutional Announcements</h1>
          <p className="text-slate-500 text-xs mt-1">Publish campus notices, pin priority alerts, and target specific academic departments.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-slate-900/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Announcement</span>
        </button>
      </div>

      {/* Category Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['All', 'Academic', 'Events', 'Administrative', 'Urgent'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              selectedCategory === cat
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Pinned Announcements Section */}
      {pinnedList.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
            <Pin className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Pinned Priority Bulletins ({pinnedList.length})</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pinnedList.map((item) => (
              <div
                key={item.id}
                className="bg-gradient-to-br from-amber-50/50 to-orange-50/20 border border-amber-200 rounded-2xl p-5 shadow-xs space-y-3 relative group"
              >
                <div className="flex justify-between items-start gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryBadge(item.category)}`}>
                    {item.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onTogglePinAnnouncement(item.id)}
                      className="text-amber-600 hover:text-amber-800 p-1 rounded-lg hover:bg-amber-100/50 transition-colors"
                      title="Unpin Announcement"
                    >
                      <Pin className="w-3.5 h-3.5 fill-amber-500" />
                    </button>
                    <button
                      onClick={() => {
                        onDeleteAnnouncement(item.id);
                        showToast('Removed', 'Announcement archived.', 'info');
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm leading-snug">{item.title}</h4>
                  <p className="text-slate-600 leading-relaxed mt-1.5 text-xs">{item.content}</p>
                </div>

                <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-amber-200/50 pt-2.5 font-mono">
                  <span>To: {item.targetAudience}</span>
                  <span>By: {item.postedBy} • {item.createdAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Regular Feed Section */}
      <div className="space-y-3">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <Megaphone className="w-4 h-4 text-slate-500" />
          <span>General Announcement Feed ({regularList.length})</span>
        </h3>

        <div className="space-y-3">
          {regularList.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 text-slate-400">
              No bulletins published under selected category.
            </div>
          ) : (
            regularList.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3 hover:border-slate-300 transition-all"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryBadge(item.category)}`}>
                      {item.category}
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                      Audience: {item.targetAudience}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onTogglePinAnnouncement(item.id)}
                      className="text-slate-400 hover:text-amber-600 p-1 rounded-lg hover:bg-amber-50 transition-colors"
                      title="Pin Announcement to Top"
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        onDeleteAnnouncement(item.id);
                        showToast('Removed', 'Announcement archived.', 'info');
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-800 text-sm leading-snug">{item.title}</h4>
                  <p className="text-slate-600 leading-relaxed mt-1 text-xs">{item.content}</p>
                </div>

                <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 pt-2 font-mono">
                  <span>Posted by: {item.postedBy}</span>
                  <span>{item.createdAt}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 relative z-10 space-y-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-purple-600" />
              <span>Publish Institutional Bulletin</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Announcement Header *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Term Hackathon Registration"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Category Tag</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold bg-white text-slate-700"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Events">Events</option>
                    <option value="Administrative">Administrative</option>
                    <option value="Urgent">Urgent Alert</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Target Audience</label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold bg-white text-slate-700"
                  >
                    <option value="All">All Audiences</option>
                    <option value="Students">Students Only</option>
                    <option value="Teachers">Teachers Only</option>
                    <option value="Employees">Staff Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Announcement Content *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Detail instructions, guidelines or event specs..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none leading-relaxed text-slate-700"
                />
              </div>

              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded text-amber-600"
                />
                <span>Pin to top as priority bulletin</span>
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl"
                >
                  Broadcast Bulletin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
