import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminAnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAnnouncement, setCurrentAnnouncement] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    titleHindi: '',
    content: '',
    contentHindi: '',
    type: 'general',
    priority: 'medium',
    category: 'general',
    targetAudience: 'all',
    status: 'published',
    featured: false,
    pinned: false,
    announcementLanguage: 'bilingual'
  });
  const [actionLoading, setActionLoading] = useState(false);

  const { token } = useAuthStore();

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/announcements', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch announcements');
      }
      
      const data = await response.json();
      console.log('Fetched announcements:', data);
      
      if (data.success && data.data) {
        setAnnouncements(data.data.announcements || []);
      } else {
        setAnnouncements([]);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
      toast.error('Failed to fetch announcements');
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setCurrentAnnouncement(null);
    setFormData({
      title: '',
      titleHindi: '',
      content: '',
      contentHindi: '',
      type: 'general',
      priority: 'medium',
      category: 'general',
      targetAudience: 'all',
      status: 'published',
      featured: false,
      pinned: false,
      announcementLanguage: 'bilingual'
    });
    setShowModal(true);
  };

  const openEditModal = (announcement) => {
    setIsEditing(true);
    setCurrentAnnouncement(announcement);
    
    // Map old values to new values if they exist
    let languageValue = announcement.announcementLanguage || announcement.language || 'bilingual';
    if (languageValue === 'both') languageValue = 'bilingual';
    if (languageValue === 'en') languageValue = 'english';
    if (languageValue === 'hi') languageValue = 'hindi';
    
    setFormData({
      title: announcement.title || '',
      titleHindi: announcement.titleHindi || '',
      content: announcement.content || '',
      contentHindi: announcement.contentHindi || '',
      type: announcement.type || 'general',
      priority: announcement.priority || 'medium',
      category: announcement.category || 'general',
      targetAudience: announcement.targetAudience || 'all',
      status: announcement.status || 'published',
      featured: announcement.featured || false,
      pinned: announcement.pinned || false,
      announcementLanguage: languageValue
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    
    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing 
      ? `/api/announcements/${currentAnnouncement._id}` 
      : '/api/announcements';

    try {
      console.log('Submitting announcement:', { method, url, formData });
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      console.log('Response:', result);

      if (response.ok && result.success) {
        toast.success(result.message || `Announcement ${isEditing ? 'updated' : 'created'} successfully!`);
        fetchAnnouncements();
        setShowModal(false);
      } else {
        toast.error(result.message || `Failed to ${isEditing ? 'update' : 'create'} announcement`);
        console.error('Error details:', result);
      }
    } catch (error) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} announcement:`, error);
      toast.error(`Error ${isEditing ? 'updating' : 'creating'} announcement`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (announcementId) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;

    setActionLoading(true);
    try {
      const response = await fetch(`/api/announcements/${announcementId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast.success(result.message || 'Announcement deleted successfully!');
        fetchAnnouncements();
      } else {
        toast.error(result.message || 'Failed to delete announcement');
      }
    } catch (error) {
      console.error('Error deleting announcement:', error);
      toast.error('Error deleting announcement');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesSearch = announcement.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.announcementId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || announcement.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'draft': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'archived': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'medium': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'low': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Announcements Management
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Create and manage announcements for citizens
              </p>
            </div>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add New Announcement
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Search Announcements
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by title or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              
              <div className="sm:w-48">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center justify-between lg:justify-end">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Total: {filteredAnnouncements.length} announcements
              </div>
            </div>
          </div>
        </div>

        {/* Announcements Table */}
        {filteredAnnouncements.length > 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Created At
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredAnnouncements.map((announcement) => (
                    <tr key={announcement._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {announcement.title}
                        </div>
                        {announcement.titleHindi && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {announcement.titleHindi}
                          </div>
                        )}
                        {announcement.announcementId && (
                          <div className="text-xs text-gray-400 dark:text-gray-500">
                            ID: {announcement.announcementId}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 capitalize">
                        {announcement.type?.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPriorityColor(announcement.priority)}`}>
                          {announcement.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(announcement.status)}`}>
                          {announcement.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(announcement.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openEditModal(announcement)}
                            className="text-primary hover:text-primary/80 transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(announcement._id)}
                            className="text-red-600 hover:text-red-800 transition-colors"
                            title="Delete"
                            disabled={actionLoading}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="text-center py-12">
              <div className="mx-auto h-12 w-12 text-gray-400">
                <Search className="w-full h-full" />
              </div>
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                No announcements found
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {searchTerm || filterStatus !== 'all'
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Get started by creating a new announcement.'}
              </p>
              {!searchTerm && filterStatus === 'all' && (
                <div className="mt-6">
                  <button
                    onClick={openCreateModal}
                    className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Add New Announcement
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Announcement Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col">
            {/* Modal Header - Fixed */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 bg-gradient-to-r from-primary/5 to-primary/10 dark:from-primary/10 dark:to-primary/20">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {isEditing ? 'Edit Announcement' : 'Create New Announcement'}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {isEditing ? 'Update announcement details and settings' : 'Fill in the details to create a new announcement'}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Form Content */}
            <form id="announcement-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-6 space-y-6">
                {/* Basic Information */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Basic Information</h4>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Title (English) *
                      </label>
                      <input 
                        type="text" 
                        name="title" 
                        value={formData.title} 
                        onChange={handleInputChange} 
                        required
                        className="input-field px-3 py-2"
                        placeholder="Enter announcement title in English"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Title (Hindi)
                      </label>
                      <input 
                        type="text" 
                        name="titleHindi" 
                        value={formData.titleHindi} 
                        onChange={handleInputChange}
                        className="input-field px-3 py-2"
                        placeholder="घोषणा का शीर्षक हिंदी में दर्ज करें"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Content (English) *
                      </label>
                      <textarea 
                        name="content" 
                        rows="4" 
                        value={formData.content} 
                        onChange={handleInputChange} 
                        required
                        className="input-field px-3 py-2"
                        placeholder="Enter announcement content in English"
                      ></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Content (Hindi)
                      </label>
                      <textarea 
                        name="contentHindi" 
                        rows="4" 
                        value={formData.contentHindi} 
                        onChange={handleInputChange}
                        className="input-field px-3 py-2"
                        placeholder="घोषणा की सामग्री हिंदी में दर्ज करें"
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Settings and Configuration */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Settings & Configuration</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Type *
                      </label>
                      <select 
                        name="type" 
                        value={formData.type} 
                        onChange={handleInputChange} 
                        required
                        className="input-field px-3 py-2"
                      >
                        <option value="general">General</option>
                        <option value="scheme_launch">Scheme Launch</option>
                        <option value="deadline_reminder">Deadline Reminder</option>
                        <option value="policy_update">Policy Update</option>
                        <option value="event_notification">Event Notification</option>
                        <option value="emergency">Emergency</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="holiday">Holiday</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Priority *
                      </label>
                      <select 
                        name="priority" 
                        value={formData.priority} 
                        onChange={handleInputChange} 
                        required
                        className="input-field px-3 py-2"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Category *
                      </label>
                      <select 
                        name="category" 
                        value={formData.category} 
                        onChange={handleInputChange} 
                        required
                        className="input-field px-3 py-2"
                      >
                        <option value="general">General</option>
                        <option value="schemes">Schemes</option>
                        <option value="services">Services</option>
                        <option value="events">Events</option>
                        <option value="deadlines">Deadlines</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="policy">Policy</option>
                        <option value="emergency">Emergency</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Status *
                      </label>
                      <select 
                        name="status" 
                        value={formData.status} 
                        onChange={handleInputChange} 
                        required
                        className="input-field px-3 py-2"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Language *
                      </label>
                      <select 
                        name="announcementLanguage" 
                        value={formData.announcementLanguage} 
                        onChange={handleInputChange} 
                        required
                        className="input-field px-3 py-2"
                      >
                        <option value="english">English Only</option>
                        <option value="hindi">Hindi Only</option>
                        <option value="bilingual">Bilingual (Both)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 mt-6">
                    <label className="flex items-center">
                      <input 
                        type="checkbox" 
                        name="featured" 
                        checked={formData.featured} 
                        onChange={handleCheckboxChange}
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" 
                      />
                      <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">Featured Announcement</span>
                    </label>
                    <label className="flex items-center">
                      <input 
                        type="checkbox" 
                        name="pinned" 
                        checked={formData.pinned} 
                        onChange={handleCheckboxChange}
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" 
                      />
                      <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">Pin to Top</span>
                    </label>
                  </div>
                </div>
              </div>
            </form>

            {/* Modal Footer with Action Buttons - Fixed */}
            <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-gray-700 flex-shrink-0 bg-gray-50 dark:bg-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Required fields are marked with *
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary px-4 py-2"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="announcement-form"
                  disabled={actionLoading}
                  className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span className="ml-2">{isEditing ? 'Updating...' : 'Creating...'}</span>
                    </>
                  ) : (
                    <span>{isEditing ? 'Update Announcement' : 'Create Announcement'}</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnnouncementsPage;