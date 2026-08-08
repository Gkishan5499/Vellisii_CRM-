import React, { useState } from 'react';
import { FolderOpen, Search, Filter, Plus, FileText, Download, Trash, Upload, Cloud } from 'lucide-react';
import { StudentDocument } from '../types';

interface DocumentsViewProps {
  documents: Array<{ id: string; name: string; category: string; size: string; uploadedBy: string; date: string }>;
  onAddDocument: (name: string, category: string, size: string, uploadedBy: string) => void;
  onDeleteDocument: (id: string) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  documents,
  onAddDocument,
  onDeleteDocument,
  showToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [newDocName, setNewDocName] = useState('');
  const [newDocCat, setNewDocCat] = useState('Academic');

  // Drag and drop mock hover state
  const [isDragging, setIsDragging] = useState(false);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;
    
    onAddDocument(newDocName, newDocCat, '2.1 MB', 'Kishan (Admin)');
    showToast('Document Stored', `File "${newDocName}" uploaded successfully.`, 'success');
    setNewDocName('');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    // Simulate drops of some files
    onAddDocument('Dropped_Syllabus_Attachment.pdf', 'Academic', '3.4 MB', 'Kishan (Admin)');
    showToast('Document Stored', 'Dropped_Syllabus_Attachment.pdf uploaded via Drag and Drop.', 'success');
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'All' || doc.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
      
      {/* Search and Filters, List layout */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-sm text-slate-800">Corporate Documents Hub</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Manage policy logs, tuition lists, and academic curriculum syllabi.</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 w-full sm:max-w-xs group">
            <Search className="h-4 w-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
            <input
              type="text"
              placeholder="Search document names..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none border-none w-full"
            />
          </div>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2">
          {['All', 'Policy', 'Finance', 'Academic'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Documents list */}
        <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
          {filteredDocs.length === 0 ? (
            <div className="py-12 text-center text-slate-400">No matching files found.</div>
          ) : (
            filteredDocs.map((doc) => (
              <div key={doc.id} className="border border-slate-100 rounded-xl p-3 flex items-center justify-between bg-slate-50/20 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-700 truncate leading-normal">{doc.name}</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                      <span className="font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{doc.category}</span>
                      <span>{doc.size}</span>
                      <span>•</span>
                      <span>Uploaded by {doc.uploadedBy} on {doc.date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => showToast('Downloading file', `Dispatched downloding token for "${doc.name}"`, 'info')}
                    className="p-1.5 hover:bg-slate-100 hover:text-blue-600 rounded-lg text-slate-400 transition-all cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      onDeleteDocument(doc.id);
                      showToast('File Removed', `Archived document "${doc.name}"`, 'success');
                    }}
                    className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg text-slate-400 transition-all cursor-pointer"
                  >
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Uploader section (including drag-and-drop widget) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-5 lg:col-span-1 flex flex-col justify-between">
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-800">Upload Credentials</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Securely attach agreements or transcript certificates.</p>
          </div>

          {/* Drag and Drop sandbox */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-6 text-center space-y-2.5 transition-colors cursor-pointer select-none ${
              isDragging ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
            }`}
          >
            <div className="mx-auto h-10 w-10 bg-white border border-slate-200 text-blue-600 flex items-center justify-center rounded-xl shadow-sm">
              <Cloud className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <p className="font-bold text-slate-700">Drag & Drop files</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Supports PDF, XLSX or DOCX up to 15MB</p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3" />

          {/* Form Selector */}
          <form onSubmit={handleUpload} className="space-y-3.5">
            <div>
              <label className="block font-bold text-slate-500 mb-1">Document File Name</label>
              <input
                type="text"
                required
                placeholder="Curriculum_Track_V3.pdf"
                value={newDocName}
                onChange={(e) => setNewDocName(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-500 mb-1">Audit Category</label>
              <select
                value={newDocCat}
                onChange={(e) => setNewDocCat(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none font-semibold"
              >
                <option value="Academic">Academic Document</option>
                <option value="Policy">Policy / Compliance</option>
                <option value="Finance">Finance Spreadsheet</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Store Document</span>
            </button>
          </form>
        </div>
      </div>

    </div>
  );
};
