import React, { useState, useEffect } from 'react';
import * as mammoth from 'mammoth';
import { Plus, Trash2, Edit, Upload } from 'lucide-react';

const AdminContent = () => {
  const [communities, setCommunities] = useState([]);
  const [categories, setCategories] = useState([]);

  const [contentList, setContentList] = useState([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [showContentForm, setShowContentForm] = useState(false);
  const [contentFormData, setContentFormData] = useState({ tribe: '', category: '', article_title: '', content: '', source_url: '' });

  const [activeCommunity, setActiveCommunity] = useState('');
  const [activeCategory, setActiveCategory] = useState('');

  const [showAddTribe, setShowAddTribe] = useState(false);
  const [newTribeName, setNewTribeName] = useState('');

  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    fetchMetadata();
    fetchContent();
  }, []);

  const fetchMetadata = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/metadata', { cache: 'no-store' });
      const data = await res.json();
      setCommunities(data.tribes || []);
      setCategories(data.categories || []);
      if (data.tribes && data.tribes.length > 0 && !activeCommunity) setActiveCommunity(data.tribes[0]);
      if (data.categories && data.categories.length > 0 && !activeCategory) setActiveCategory(data.categories[0]);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchContent = async () => {
    setContentLoading(true);
    try {
      const res = await fetch(`http://localhost:8000/api/content?t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      setContentList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setContentLoading(false);
    }
  };

  const handleAddTribe = async (e) => {
    e.preventDefault();
    if (!newTribeName.trim()) return;
    try {
      const res = await fetch('http://localhost:8000/api/metadata/tribes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tribe: newTribeName.trim() })
      });
      if (res.ok) {
        setNewTribeName('');
        setShowAddTribe(false);
        fetchMetadata();
        setActiveCommunity(newTribeName.trim());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const res = await fetch('http://localhost:8000/api/metadata/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: newCategoryName.trim() })
      });
      if (res.ok) {
        const slug = newCategoryName.trim().toLowerCase().replace(/ /g, '_');
        setNewCategoryName('');
        setShowAddCategory(false);
        fetchMetadata();
        setActiveCategory(slug);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTribe = async (tribe) => {
    if (!window.confirm(`Are you sure you want to delete the tribe "${tribe}"?`)) return;
    try {
      const res = await fetch(`http://localhost:8000/api/metadata/tribes/${tribe}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchMetadata();
        if (activeCommunity === tribe) {
          setActiveCommunity(communities.length > 1 ? communities.find(c => c !== tribe) : '');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Are you sure you want to delete the content type "${category.replace(/_/g, ' ')}"?`)) return;
    try {
      const res = await fetch(`http://localhost:8000/api/metadata/categories/${category}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchMetadata();
        if (activeCategory === category) {
          setActiveCategory(categories.length > 1 ? categories.find(c => c !== category) : '');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleContentSubmit = async (e) => {
    e.preventDefault();
    setContentLoading(true);
    try {
      const url = editingContent
        ? `http://localhost:8000/api/content/${editingContent.id}`
        : 'http://localhost:8000/api/content';

      const payload = {
        tribe: activeCommunity,
        category: activeCategory,
        article_title: contentFormData.article_title,
        content: contentFormData.content,
        source_url: contentFormData.source_url
      };

      const res = await fetch(url, {
        method: editingContent ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowContentForm(false);
        setEditingContent(null);
        setContentFormData({ tribe: '', category: '', article_title: '', content: '', source_url: '' });
        fetchContent();
      }
    } catch (err) {
      console.error(err);
    }
    setContentLoading(false);
  };

  const handleContentDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this content?")) return;
    setContentLoading(true);
    try {
      await fetch(`http://localhost:8000/api/content/${id}`, { method: 'DELETE' });
      fetchContent();
    } catch (err) {
      console.error(err);
    }
    setContentLoading(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setContentLoading(true);
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const text = result.value;

      setContentFormData(prev => ({
        ...prev,
        content: (prev.content ? prev.content + '\n\n' : '') + text
      }));
    } catch (err) {
      console.error('Error parsing word document:', err);
      alert('Failed to extract text from the Word document. Please ensure it is a valid .docx file.');
    } finally {
      setContentLoading(false);
      e.target.value = ''; // Reset file input
    }
  };

  const filteredContent = contentList.filter(
    item => item.tribe === activeCommunity && item.category === activeCategory
  );

  return (
    <div>
      <h4 className="text-white mb-4">Content Management</h4>

      {/* Community Tabs & Add Menu */}
      <div className="d-flex align-items-end mb-3 border-bottom border-secondary pb-2 overflow-auto">
        <ul className="nav nav-tabs border-0 flex-nowrap me-3">
          {communities.map(comm => (
            <li className="nav-item d-flex align-items-center" key={comm}>
              <button
                className={`nav-link text-white text-nowrap rounded-top d-flex align-items-center gap-2 ${activeCommunity === comm ? 'active bg-primary border-primary' : 'bg-transparent border-0'}`}
                onClick={() => { setActiveCommunity(comm); setShowContentForm(false); }}
                style={{ cursor: 'pointer', marginBottom: '-2px' }}
              >
                {comm}
                {activeCommunity === comm && (
                  <span
                    className="text-white-50 ms-1"
                    onClick={(e) => { e.stopPropagation(); handleDeleteTribe(comm); }}
                    style={{ padding: '0 4px', borderRadius: '4px' }}
                    title="Delete Tribe"
                  >
                    <Trash2 size={14} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>

        {showAddTribe ? (
          <form onSubmit={handleAddTribe} className="d-flex gap-2">
            <input
              type="text"
              className="form-control form-control-sm bg-dark text-white border-secondary"
              placeholder="New Tribe..."
              value={newTribeName}
              onChange={e => setNewTribeName(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn btn-primary btn-sm">Add</button>
            <button type="button" className="btn btn-outline-light btn-sm" onClick={() => setShowAddTribe(false)}>X</button>
          </form>
        ) : (
          <button className="btn btn-outline-secondary btn-sm text-nowrap" onClick={() => setShowAddTribe(true)}>
            <Plus size={14} className="me-1" /> Tribe
          </button>
        )}
      </div>

      {/* Category Tabs & Add Menu */}
      <div className="d-flex flex-wrap align-items-center mb-4">
        <ul className="nav nav-pills me-3">
          {categories.map(cat => (
            <li className="nav-item me-2 mb-2" key={cat}>
              <button
                className={`nav-link btn-sm text-nowrap d-flex align-items-center gap-2 ${activeCategory === cat ? 'active' : 'bg-dark text-white-50'}`}
                onClick={() => { setActiveCategory(cat); setShowContentForm(false); }}
                style={{ cursor: 'pointer' }}
              >
                {cat.replace(/_/g, ' ')}
                {activeCategory === cat && (
                  <span
                    className="text-white-50 ms-1"
                    onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat); }}
                    style={{ padding: '0 4px', borderRadius: '4px' }}
                    title="Delete Content Type"
                  >
                    <Trash2 size={14} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>

        <div className="mb-2">
          {showAddCategory ? (
            <form onSubmit={handleAddCategory} className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-sm bg-dark text-white border-secondary"
                placeholder="New Content Type..."
                value={newCategoryName}
                onChange={e => setNewCategoryName(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn btn-primary btn-sm">Add</button>
              <button type="button" className="btn btn-outline-light btn-sm" onClick={() => setShowAddCategory(false)}>X</button>
            </form>
          ) : (
            <button className="btn btn-outline-secondary btn-sm text-nowrap" onClick={() => setShowAddCategory(true)}>
              <Plus size={14} className="me-1" /> Content Type
            </button>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="text-white mb-0">
          {activeCommunity} - {activeCategory.replace(/_/g, ' ')}
        </h5>
        {!showContentForm && activeCommunity && activeCategory && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setEditingContent(null);
              setContentFormData({ tribe: activeCommunity, category: activeCategory, article_title: '', content: '', source_url: '' });
              setShowContentForm(true);
            }}
          >
            <Plus size={16} className="me-1" />
            Add Data for {activeCategory.replace(/_/g, ' ')}
          </button>
        )}
      </div>

      {/* Content Form */}
      {showContentForm && activeCommunity && activeCategory ? (
        <div className="card border-0 mb-4" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '1rem' }}>
          <div className="card-body p-4">
            <h5 className="text-white mb-3">
              {editingContent ? 'Edit Content' : 'Add New Content'}
              <span className="badge bg-secondary ms-2">{activeCommunity}</span>
              <span className="badge bg-secondary ms-2">{activeCategory.replace(/_/g, ' ')}</span>
            </h5>
            <form onSubmit={handleContentSubmit}>
              <div className="mb-3">
                <label className="form-label text-white small">Perspective / Article Title</label>
                <input
                  type="text"
                  className="form-control bg-dark border-secondary text-white mb-3"
                  value={contentFormData.article_title || ''}
                  onChange={e => setContentFormData({ ...contentFormData, article_title: e.target.value })}
                  placeholder="e.g. Mukuyu Version, Standard, Arts & Google..."
                  required
                />

                <label className="form-label text-white small">Content Data</label>
                <textarea
                  className="form-control bg-dark border-secondary text-white mb-3"
                  rows="8"
                  value={contentFormData.content}
                  onChange={e => setContentFormData({ ...contentFormData, content: e.target.value })}
                  placeholder="Enter the factual context data here..."
                  required
                ></textarea>

                <label className="form-label text-white small mt-2">Source URL (Optional)</label>
                <input
                  type="url"
                  className="form-control bg-dark border-secondary text-white mb-3"
                  value={contentFormData.source_url || ''}
                  onChange={e => setContentFormData({ ...contentFormData, source_url: e.target.value })}
                  placeholder="https://example.com/source-article"
                />

                <div className="d-flex align-items-center p-3 bg-dark bg-opacity-50 border border-secondary rounded">
                  <Upload size={20} className="text-white-50 me-3" />
                  <div className="w-100">
                    <p className="text-white small mb-2">Or automatically import text from a Word Document (.docx)</p>
                    <input
                      type="file"
                      accept=".docx"
                      onChange={handleFileUpload}
                      className="form-control form-control-sm bg-dark text-white border-secondary"
                    />
                  </div>
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary" disabled={contentLoading}>
                  {contentLoading ? 'Saving...' : 'Save Content'}
                </button>
                <button type="button" className="btn btn-outline-light" onClick={() => setShowContentForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="card border-0" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '1rem' }}>
          <div className="card-body p-4">
            {contentLoading && contentList.length === 0 ? (
              <p className="text-white-50">Loading...</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-dark table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Content Preview</th>
                      <th style={{ width: '120px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContent.map((item) => (
                      <tr key={item.id}>
                        <td className="text-white-50" style={{ whiteSpace: 'pre-wrap' }}>
                          <div className="mb-2 text-white fw-bold">{item.article_title || 'Standard'}</div>
                          {item.content.length > 200 
                            ? `${item.content.substring(0, 200)}... (Total: ${item.content.length} characters)` 
                            : item.content}
                          {item.source_url && (
                            <div className="mt-2 small">
                              <a href={item.source_url} target="_blank" rel="noreferrer" className="text-info text-decoration-none">
                                Source: {item.source_url}
                              </a>
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <button className="btn btn-outline-warning btn-sm" onClick={() => {
                              setEditingContent(item);
                              setContentFormData({ tribe: item.tribe, category: item.category, article_title: item.article_title || '', content: item.content, source_url: item.source_url || '' });
                              setShowContentForm(true);
                            }}>
                              <Edit size={14} />
                            </button>
                            <button className="btn btn-outline-danger btn-sm" onClick={() => handleContentDelete(item.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredContent.length === 0 && (
                      <tr><td colSpan="2" className="text-center text-white-50 py-5">No specific data available for this category yet. Click 'Add Data' to create an entry.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}


    </div>
  );
};

export default AdminContent;
