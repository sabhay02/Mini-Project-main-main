import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, X, ChevronDown, ChevronRight, Info } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import api from '../../store/authStore'; // Import the axios instance
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminSchemesPage = () => {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentScheme, setCurrentScheme] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    eligibility: false,
    benefits: false,
    application: false,
    contact: false,
    additional: false
  });
  
  // Initialize with complete schema structure
  const [formData, setFormData] = useState({
  name: '',
  nameHindi: '',
  description: '',
  descriptionHindi: '',
  category: 'agriculture',
  subCategory: [],
  department: 'agriculture',
  ministry: '',
  level: 'central',
  eligibility: {
    ageRange: { min: 18, max: 65 },
    // ✅ CORRECTION 1: Income limit uses the schema structure { type: Number, description: String }
    incomeLimit: { type: 100000, description: '' }, 
    gender: 'all',
    categories: [],
    location: {
      states: [],
      districts: [],
      villages: []
    },
    documents: [],
    education: [],
    other: []
  },
  benefits: {
    type: 'monetary',
    amount: { min: 0, max: 0, currency: 'INR' },
    frequency: 'one_time',
    description: ''
  },
  applicationProcess: {
    online: { available: true, portal: '', steps: [] },
    offline: { available: true, offices: [], steps: [] },
    documents: [],
    fees: { amount: 0, currency: 'INR', description: '' },
    processingTime: { days: 7, description: '7 working days' }
  },
  status: 'active',
  launchDate: '',
  endDate: '',
  contactInfo: {
    helpline: '',
    email: '',
    website: '',
    offices: []
  },
  featured: false,
  priority: 1,
  image: '',
  tags: [],
  languages: ['en', 'hi']
});


  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/schemes');
      
      setSchemes(response.data.data?.schemes || []);
    } catch (error) {
      console.error('Error fetching schemes:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch schemes');
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    
    // Handle nested object paths (e.g., "eligibility.ageRange.min")
    if (name.includes('.')) {
      const keys = name.split('.');
      setFormData(prev => {
        const newData = { ...prev };
        let current = newData;
        
        for (let i = 0; i < keys.length - 1; i++) {
          current[keys[i]] = { ...current[keys[i]] };
          current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = type === 'number' ? Number(value) : value;
        return newData;
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'number' ? Number(value) : value
      }));
    }
  };

  const handleArrayInputChange = (e, fieldPath) => {
    const { value } = e.target;
    const arrayValue = value.split(',').map(item => item.trim()).filter(item => item !== '');
    
    if (fieldPath.includes('.')) {
      const keys = fieldPath.split('.');
      setFormData(prev => {
        const newData = { ...prev };
        let current = newData;
        
        for (let i = 0; i < keys.length - 1; i++) {
          current[keys[i]] = { ...current[keys[i]] };
          current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = arrayValue;
        return newData;
      });
    } else {
      setFormData(prev => ({ ...prev, [fieldPath]: arrayValue }));
    }
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const FormSection = ({ title, section, children, description, required = false }) => {
    const isExpanded = expandedSections[section];
    
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection(section)}
          className="w-full px-6 py-4 text-left bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center space-x-3">
            {isExpanded ? (
              <ChevronDown className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            )}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                {title}
                {required && <span className="text-red-500 ml-1">*</span>}
              </h4>
              {description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{description}</p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {required && (
              <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-full">
                Required
              </span>
            )}
          </div>
        </button>
        
        {isExpanded && (
          <div className="p-6 border-t border-gray-200 dark:border-gray-700">
            {children}
          </div>
        )}
      </div>
    );
  };

  const resetForm = () => {
    setFormData({
      name: '',
      nameHindi: '',
      description: '',
      descriptionHindi: '',
      category: 'agriculture',
      subCategory: [],
      department: 'agriculture',
      ministry: '',
      level: 'central',
      eligibility: {
        ageRange: { min: 18, max: 65 },
        // ✅ CORRECTION 2: Reset form also uses the object structure
        incomeLimit: { type: 100000, description: '' },
        gender: 'all',
        categories: [],
        location: {
          states: [],
          districts: [],
          villages: []
        },
        documents: [],
        education: [],
        other: []
      },
      benefits: {
        type: 'monetary',
        amount: { min: 0, max: 0, currency: 'INR' },
        frequency: 'one_time',
        description: ''
      },
      applicationProcess: {
        online: { available: true, portal: '', steps: [] },
        offline: { available: true, offices: [], steps: [] },
        documents: [],
        fees: { amount: 0, currency: 'INR', description: '' },
        processingTime: { days: 7, description: '7 working days' }
      },
      status: 'active',
      launchDate: '',
      endDate: '',
      contactInfo: {
        helpline: '',
        email: '',
        website: '',
        offices: []
      },
      featured: false,
      priority: 1,
      image: '',
      tags: [],
      languages: ['en', 'hi']
    });
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setCurrentScheme(null);
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (scheme) => {
    setIsEditing(true);
    setCurrentScheme(scheme);
    
    // Deep merge with defaults to handle missing nested properties
    setFormData({
      name: scheme.name || '',
      nameHindi: scheme.nameHindi || '',
      description: scheme.description || '',
      descriptionHindi: scheme.descriptionHindi || '',
      category: scheme.category || 'agriculture',
      subCategory: scheme.subCategory || [],
      department: scheme.department || 'agriculture',
      ministry: scheme.ministry || '',
      level: scheme.level || 'central',
      eligibility: {
        ageRange: {
          min: scheme.eligibility?.ageRange?.min ?? 18,
          max: scheme.eligibility?.ageRange?.max ?? 65
        },
        // ✅ CORRECTION 3: Ensure incomeLimit is initialized as an object on edit
        incomeLimit: {
          type: scheme.eligibility?.incomeLimit?.type ?? 100000,
          description: scheme.eligibility?.incomeLimit?.description ?? ''
        },
        gender: scheme.eligibility?.gender || 'all',
        categories: scheme.eligibility?.categories || [],
        location: {
          states: scheme.eligibility?.location?.states || [],
          districts: scheme.eligibility?.location?.districts || [],
          villages: scheme.eligibility?.location?.villages || []
        },
        documents: scheme.eligibility?.documents || [],
        education: scheme.eligibility?.education || [],
        other: scheme.eligibility?.other || []
      },
      benefits: {
        type: scheme.benefits?.type || 'monetary',
        amount: {
          min: scheme.benefits?.amount?.min ?? 0,
          max: scheme.benefits?.amount?.max ?? 0,
          currency: scheme.benefits?.amount?.currency || 'INR'
        },
        frequency: scheme.benefits?.frequency || 'one_time',
        description: scheme.benefits?.description || ''
      },
      applicationProcess: {
        online: {
          available: scheme.applicationProcess?.online?.available ?? true,
          portal: scheme.applicationProcess?.online?.portal || '',
          steps: scheme.applicationProcess?.online?.steps || []
        },
        offline: {
          available: scheme.applicationProcess?.offline?.available ?? true,
          offices: scheme.applicationProcess?.offline?.offices || [],
          steps: scheme.applicationProcess?.offline?.steps || []
        },
        documents: scheme.applicationProcess?.documents || [],
        fees: {
          amount: scheme.applicationProcess?.fees?.amount ?? 0,
          currency: scheme.applicationProcess?.fees?.currency || 'INR',
          description: scheme.applicationProcess?.fees?.description || ''
        },
        processingTime: {
          days: scheme.applicationProcess?.processingTime?.days ?? 7,
          description: scheme.applicationProcess?.processingTime?.description || '7 working days'
        }
      },
      status: scheme.status || 'active',
      launchDate: scheme.launchDate ? new Date(scheme.launchDate).toISOString().split('T')[0] : '',
      endDate: scheme.endDate ? new Date(scheme.endDate).toISOString().split('T')[0] : '',
      contactInfo: {
        helpline: scheme.contactInfo?.helpline || '',
        email: scheme.contactInfo?.email || '',
        website: scheme.contactInfo?.website || '',
        offices: scheme.contactInfo?.offices || []
      },
      featured: scheme.featured || false,
      priority: scheme.priority ?? 1,
      image: scheme.image || '',
      tags: scheme.tags || [],
      languages: scheme.languages || ['en', 'hi']
    });
    
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      let response;
      if (isEditing) {
        response = await api.put(`/admin/schemes/${currentScheme._id}`, formData);
      } else {
        response = await api.post('/admin/schemes', formData);
      }

      toast.success(response.data.message || `Scheme ${isEditing ? 'updated' : 'created'} successfully!`);
      fetchSchemes();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} scheme:`, error);
      const errorMessage = error.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} scheme`;
      const errors = error.response?.data?.errors;
      
      if (errors && Array.isArray(errors)) {
        // Show detailed validation errors
        errors.forEach(err => {
          toast.error(err.msg || err.message || 'Validation error');
        });
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (schemeId) => {
    try {
      const response = await api.delete(`/admin/schemes/${schemeId}`);

      if (response.status === 200) {
        toast.success('Scheme deleted successfully');
        fetchSchemes();
        setShowDeleteModal(null);
      }
    } catch (error) {
      console.error('Error deleting scheme:', error);
      toast.error(error.response?.data?.message || 'Failed to delete scheme');
    }
  };

  const filteredSchemes = schemes.filter(scheme => {
    const matchesSearch = scheme.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.schemeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.nameHindi?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || scheme.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || scheme.category === filterCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'inactive': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'suspended': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'discontinued': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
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
                Schemes Management
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Create and manage government schemes for citizens
              </p>
            </div>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Scheme
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search Schemes
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name, ID, or Hindi name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All Categories</option>
                <option value="agriculture">Agriculture</option>
                <option value="education">Education</option>
                <option value="healthcare">Healthcare</option>
                <option value="housing">Housing</option>
                <option value="employment">Employment</option>
                <option value="women_welfare">Women Welfare</option>
                <option value="senior_citizens">Senior Citizens</option>
                <option value="disabled_welfare">Disabled Welfare</option>
                <option value="social_security">Social Security</option>
                <option value="infrastructure">Infrastructure</option>
                <option value="environment">Environment</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Schemes Table */}
        {filteredSchemes.length > 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Scheme ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Featured
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredSchemes.map((scheme) => (
                    <tr key={scheme._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {scheme.schemeId}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{scheme.name}</div>
                        {scheme.nameHindi && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">{scheme.nameHindi}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 capitalize">
                        {scheme.category.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 capitalize">
                        {scheme.department?.replace('_', ' ') || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(scheme.status)}`}>
                          {scheme.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {scheme.featured ? (
                          <span className="text-yellow-500">★ Featured</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openEditModal(scheme)}
                            className="text-primary hover:text-primary/80 transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteModal(scheme._id)}
                            className="text-red-600 hover:text-red-800 transition-colors"
                            title="Delete"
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
                No schemes found
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {searchTerm || filterStatus !== 'all' || filterCategory !== 'all'
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Get started by creating a new scheme.'}
              </p>
              {!searchTerm && filterStatus === 'all' && filterCategory === 'all' && (
                <div className="mt-6">
                  <button
                    onClick={openCreateModal}
                    className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Scheme
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900">
                <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mt-4">
                Delete Scheme
              </h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Are you sure you want to delete this scheme? This action cannot be undone.
                </p>
              </div>
              <div className="items-center px-4 py-3">
                <button
                  onClick={() => handleDelete(showDeleteModal)}
                  className="px-4 py-2 bg-red-600 text-white text-base font-medium rounded-md w-24 mr-2 hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md w-24 hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scheme Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col">
            {/* Modal Header - Fixed */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 bg-gradient-to-r from-primary/5 to-primary/10 dark:from-primary/10 dark:to-primary/20">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {isEditing ? 'Edit Scheme' : 'Create New Scheme'}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {isEditing ? 'Update scheme details and settings' : 'Fill in the details to create a new government scheme'}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Form Content */}
            <form id="scheme-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-6 space-y-6">
                {/* Basic Information Section */}
                <FormSection 
                  title="Basic Information" 
                  section="basic" 
                  required={true}
                  description="Essential details about the scheme including name, description, and categorization"
                >
                  <div className="space-y-6">
                    {/* Scheme Names */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Scheme Name (English) *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          className="input-field px-3 py-2"
                          placeholder="Enter scheme name in English"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Scheme Name (Hindi)
                        </label>
                        <input
                          type="text"
                          name="nameHindi"
                          value={formData.nameHindi}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="योजना का नाम हिंदी में दर्ज करें"
                        />
                      </div>
                    </div>

                    {/* Descriptions */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Description (English) *
                        </label>
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleInputChange}
                          required
                          rows="4"
                          className="input-field px-3 py-2"
                          placeholder="Provide detailed description of the scheme"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Description (Hindi)
                        </label>
                        <textarea
                          name="descriptionHindi"
                          value={formData.descriptionHindi}
                          onChange={handleInputChange}
                          rows="4"
                          className="input-field px-3 py-2"
                          placeholder="योजना का विस्तृत विवरण प्रदान करें"
                        />
                      </div>
                    </div>

                    {/* Categorization */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                          <option value="agriculture">Agriculture</option>
                          <option value="education">Education</option>
                          <option value="healthcare">Healthcare</option>
                          <option value="housing">Housing</option>
                          <option value="employment">Employment</option>
                          <option value="women_child_development">Women & Child Development</option>
                          <option value="social_justice">Social Justice</option>
                          <option value="labour">Labour</option>
                          <option value="finance">Finance</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Department *
                        </label>
                        <select
                          name="department"
                          value={formData.department}
                          onChange={handleInputChange}
                          required
                          className="input-field px-3 py-2"
                        >
                          <option value="agriculture">Agriculture</option>
                          <option value="education">Education</option>
                          <option value="health">Health</option>
                          <option value="rural_development">Rural Development</option>
                          <option value="women_child_development">Women & Child Development</option>
                          <option value="social_justice">Social Justice</option>
                          <option value="labour">Labour</option>
                          <option value="housing">Housing</option>
                          <option value="finance">Finance</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Level *
                        </label>
                        <select
                          name="level"
                          value={formData.level}
                          onChange={handleInputChange}
                          required
                          className="input-field px-3 py-2"
                        >
                          <option value="central">Central</option>
                          <option value="state">State</option>
                          <option value="district">District</option>
                          <option value="village">Village</option>
                        </select>
                      </div>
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
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                          <option value="suspended">Suspended</option>
                          <option value="discontinued">Discontinued</option>
                        </select>
                      </div>
                    </div>

                    {/* Additional Basic Info */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Ministry *
                        </label>
                        <input
                          type="text"
                          name="ministry"
                          value={formData.ministry}
                          onChange={handleInputChange}
                          required
                          className="input-field px-3 py-2"
                          placeholder="e.g., Ministry of Agriculture"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Image URL
                        </label>
                        <input
                          type="text"
                          name="image"
                          value={formData.image}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                    </div>
                  </div>
                </FormSection>

                {/* Eligibility Criteria Section */}
                <FormSection 
                  title="Eligibility Criteria" 
                  section="eligibility"
                  description="Define who is eligible for this scheme including age, income, and other requirements"
                >
                  <div className="space-y-6">
                    {/* Age and Income */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Minimum Age
                        </label>
                        <input
                          type="number"
                          name="eligibility.ageRange.min"
                          value={formData.eligibility.ageRange.min}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="18"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Maximum Age
                        </label>
                        <input
                          type="number"
                          name="eligibility.ageRange.max"
                          value={formData.eligibility.ageRange.max}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="65"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Income Limit (₹)
                        </label>
                        <input
                          type="number"
                          name="eligibility.incomeLimit.type"
                          value={formData.eligibility.incomeLimit.type}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="100000"
                        />
                      </div>
                    </div>
                    
                    {/* Income Description and Gender */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Income Limit Description
                        </label>
                        <input
                          type="text"
                          name="eligibility.incomeLimit.description"
                          value={formData.eligibility.incomeLimit.description}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="e.g., Annual Household Income"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Gender Eligibility
                        </label>
                        <select
                          name="eligibility.gender"
                          value={formData.eligibility.gender}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                        >
                          <option value="all">All</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    {/* Categories and Documents */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Categories (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={formData.eligibility.categories.join(', ')}
                          onChange={(e) => handleArrayInputChange(e, 'eligibility.categories')}
                          className="input-field px-3 py-2"
                          placeholder="e.g., SC, ST, OBC, General"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Required Documents (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={formData.eligibility.documents.join(', ')}
                          onChange={(e) => handleArrayInputChange(e, 'eligibility.documents')}
                          className="input-field px-3 py-2"
                          placeholder="e.g., Aadhaar, PAN Card"
                        />
                      </div>
                    </div>
                  </div>
                </FormSection>

                {/* Benefits Section */}
                <FormSection 
                  title="Benefits" 
                  section="benefits"
                  description="Define the benefits and financial assistance provided by this scheme"
                >
                  <div className="space-y-6">
                    {/* Benefit Type and Amount */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Benefit Type *
                        </label>
                        <select
                          name="benefits.type"
                          value={formData.benefits.type}
                          onChange={handleInputChange}
                          required
                          className="input-field px-3 py-2"
                        >
                          <option value="monetary">Monetary</option>
                          <option value="non_monetary">Non-Monetary</option>
                          <option value="both">Both</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Min Amount (₹)
                        </label>
                        <input
                          type="number"
                          name="benefits.amount.min"
                          value={formData.benefits.amount.min}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Max Amount (₹)
                        </label>
                        <input
                          type="number"
                          name="benefits.amount.max"
                          value={formData.benefits.amount.max}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="0"
                        />
                      </div>
                    </div>

                    {/* Frequency and Description */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Frequency
                        </label>
                        <select
                          name="benefits.frequency"
                          value={formData.benefits.frequency}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                        >
                          <option value="one_time">One Time</option>
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="yearly">Yearly</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Benefit Description
                        </label>
                        <input
                          type="text"
                          name="benefits.description"
                          value={formData.benefits.description}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="Brief description of benefits"
                        />
                      </div>
                    </div>
                  </div>
                </FormSection>

                {/* Application Process Section */}
                <FormSection 
                  title="Application Process" 
                  section="application"
                  description="Configure how citizens can apply for this scheme - online and offline options"
                >
                  <div className="space-y-6">
                    {/* Online Application */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center mb-4">
                        <input
                          type="checkbox"
                          name="applicationProcess.online.available"
                          checked={formData.applicationProcess.online.available}
                          onChange={(e) => {
                            setFormData(prev => ({
                              ...prev,
                              applicationProcess: {
                                ...prev.applicationProcess,
                                online: {
                                  ...prev.applicationProcess.online,
                                  available: e.target.checked
                                }
                              }
                            }));
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <label className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Online Application Available
                        </label>
                      </div>
                      {formData.applicationProcess.online.available && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Portal URL
                            </label>
                            <input
                              type="text"
                              name="applicationProcess.online.portal"
                              value={formData.applicationProcess.online.portal}
                              onChange={handleInputChange}
                              className="input-field px-3 py-2"
                              placeholder="https://portal.example.com"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Application Steps (comma-separated)
                            </label>
                            <textarea
                              value={formData.applicationProcess.online.steps.join(', ')}
                              onChange={(e) => handleArrayInputChange(e, 'applicationProcess.online.steps')}
                              rows="3"
                              className="input-field px-3 py-2"
                              placeholder="Step 1, Step 2, Step 3..."
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Offline Application */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center mb-4">
                        <input
                          type="checkbox"
                          name="applicationProcess.offline.available"
                          checked={formData.applicationProcess.offline.available}
                          onChange={(e) => {
                            setFormData(prev => ({
                              ...prev,
                              applicationProcess: {
                                ...prev.applicationProcess,
                                offline: {
                                  ...prev.applicationProcess.offline,
                                  available: e.target.checked
                                }
                              }
                            }));
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <label className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Offline Application Available
                        </label>
                      </div>
                      {formData.applicationProcess.offline.available && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Office Locations (comma-separated)
                            </label>
                            <textarea
                              value={formData.applicationProcess.offline.offices.join(', ')}
                              onChange={(e) => handleArrayInputChange(e, 'applicationProcess.offline.offices')}
                              rows="2"
                              className="input-field px-3 py-2"
                              placeholder="Office 1, Office 2..."
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Application Steps (comma-separated)
                            </label>
                            <textarea
                              value={formData.applicationProcess.offline.steps.join(', ')}
                              onChange={(e) => handleArrayInputChange(e, 'applicationProcess.offline.steps')}
                              rows="3"
                              className="input-field px-3 py-2"
                              placeholder="Step 1, Step 2, Step 3..."
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Processing Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Processing Time (days)
                        </label>
                        <input
                          type="number"
                          name="applicationProcess.processingTime.days"
                          value={formData.applicationProcess.processingTime.days}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="7"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Application Fee (₹)
                        </label>
                        <input
                          type="number"
                          name="applicationProcess.fees.amount"
                          value={formData.applicationProcess.fees.amount}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Fee Description
                        </label>
                        <input
                          type="text"
                          name="applicationProcess.fees.description"
                          value={formData.applicationProcess.fees.description}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                          placeholder="Fee details"
                        />
                      </div>
                    </div>
                  </div>
                </FormSection>

                {/* Contact Information Section */}
                <FormSection 
                  title="Contact Information" 
                  section="contact"
                  description="Provide contact details for citizens to get help with this scheme"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Helpline Number
                      </label>
                      <input
                        type="text"
                        name="contactInfo.helpline"
                        value={formData.contactInfo.helpline}
                        onChange={handleInputChange}
                        className="input-field px-3 py-2"
                        placeholder="+91 9876543210"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        name="contactInfo.email"
                        value={formData.contactInfo.email}
                        onChange={handleInputChange}
                        className="input-field px-3 py-2"
                        placeholder="info@example.gov.in"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Website
                      </label>
                      <input
                        type="text"
                        name="contactInfo.website"
                        value={formData.contactInfo.website}
                        onChange={handleInputChange}
                        className="input-field px-3 py-2"
                        placeholder="https://scheme.gov.in"
                      />
                    </div>
                  </div>
                </FormSection>

                {/* Additional Settings Section */}
                <FormSection 
                  title="Additional Settings" 
                  section="additional"
                  description="Configure additional settings like priority, dates, and tags"
                >
                  <div className="space-y-6">
                    {/* Priority and Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Priority (1-10)
                        </label>
                        <input
                          type="number"
                          name="priority"
                          value={formData.priority}
                          onChange={handleInputChange}
                          min="1"
                          max="10"
                          className="input-field px-3 py-2"
                          placeholder="1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Launch Date
                        </label>
                        <input
                          type="date"
                          name="launchDate"
                          value={formData.launchDate}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          End Date
                        </label>
                        <input
                          type="date"
                          name="endDate"
                          value={formData.endDate}
                          onChange={handleInputChange}
                          className="input-field px-3 py-2"
                        />
                      </div>
                    </div>

                    {/* Tags and Featured */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Tags (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={formData.tags.join(', ')}
                          onChange={(e) => handleArrayInputChange(e, 'tags')}
                          className="input-field px-3 py-2"
                          placeholder="e.g., farmer, subsidy, financial"
                        />
                      </div>
                      <div className="flex items-center pt-6">
                        <input
                          type="checkbox"
                          name="featured"
                          checked={formData.featured}
                          onChange={handleCheckboxChange}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <label className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Mark as Featured Scheme
                        </label>
                      </div>
                    </div>
                  </div>
                </FormSection>
              </div>
            </form>

            {/* Modal Footer with Action Buttons - Fixed */}
            <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-gray-700 flex-shrink-0 bg-gray-50 dark:bg-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <Info className="w-4 h-4 inline mr-1" />
                Required fields are marked with *
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="btn-secondary px-4 py-2"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="scheme-form"
                  disabled={actionLoading}
                  className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span className="ml-2">{isEditing ? 'Updating...' : 'Creating...'}</span>
                    </>
                  ) : (
                    <span>{isEditing ? 'Update Scheme' : 'Create Scheme'}</span>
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

export default AdminSchemesPage;