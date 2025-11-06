import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useApp } from '../contexts/AppContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  FileText, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  XCircle, 
  AlertCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  Users,
  FileCheck,
  Megaphone,
  ExternalLink
} from 'lucide-react';

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { 
    applications, 
    grievances, 
    schemes, 
    announcements, 
    stats,
    fetchApplications, 
    fetchGrievances, 
    fetchSchemes,
    fetchAnnouncements 
  } = useApp();
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchApplications(),
          fetchGrievances(),
          fetchSchemes({ limit: 3, status: 'active' }),
          fetchAnnouncements({ limit: 3 })
        ]);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, fetchApplications, fetchGrievances, fetchSchemes, fetchAnnouncements]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
      case 'resolved':
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending':
      case 'draft':
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'under_review':
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
      case 'resolved':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
      case 'submitted':
        return <Clock className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      case 'under_review':
      case 'in_progress':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  // Calculate stats from actual data
  const dashboardStats = {
    totalApplications: applications?.length || 0,
    totalGrievances: grievances?.length || 0,
    pendingApplications: applications?.filter(a => a.status === 'pending' || a.status === 'submitted')?.length || 0,
    approvedApplications: applications?.filter(a => a.status === 'approved' || a.status === 'completed')?.length || 0,
    pendingGrievances: grievances?.filter(g => g.status === 'pending' || g.status === 'submitted')?.length || 0,
    resolvedGrievances: grievances?.filter(g => g.status === 'resolved' || g.status === 'completed')?.length || 0,
  };

  const recentActivity = [
    ...(applications || []).slice(0, 5).map(app => ({ ...app, type: 'application' })),
    ...(grievances || []).slice(0, 5).map(griev => ({ ...griev, type: 'grievance' }))
  ].sort((a, b) => new Date(b.createdAt || b.submittedAt) - new Date(a.createdAt || a.submittedAt)).slice(0, 5);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      {/* Header Section */}
      <div className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Welcome back, {user?.name || 'User'}!
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Here's an overview of your account and recent activity
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/applications/new"
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                New Grievance
              </Link>
              <Link
                to="/applications/new"
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Application
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Applications */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Applications</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardStats.totalApplications}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-gray-600 dark:text-gray-400">
                {dashboardStats.approvedApplications} approved
              </span>
            </div>
          </div>

          {/* Total Grievances */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Grievances</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardStats.totalGrievances}
                </p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <MessageSquare className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-gray-600 dark:text-gray-400">
                {dashboardStats.resolvedGrievances} resolved
              </span>
            </div>
          </div>

          {/* Pending Applications */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">
                  {dashboardStats.pendingApplications + dashboardStats.pendingGrievances}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                Under review
              </span>
            </div>
          </div>

          {/* Approved/Resolved */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Resolved</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {dashboardStats.approvedApplications + dashboardStats.resolvedGrievances}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                Total resolved
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
              </div>
              <div className="p-6">
                {recentActivity.length > 0 ? (
                  <div className="space-y-4">
                    {recentActivity.map((item, index) => (
                      <Link
                        key={index}
                        to={item.type === 'application' ? `/applications/${item._id}` : `/grievances/${item._id}`}
                        className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <div className={`p-2 rounded-lg ${
                              item.type === 'application' 
                                ? 'bg-blue-100 dark:bg-blue-900' 
                                : 'bg-orange-100 dark:bg-orange-900'
                            }`}>
                              {item.type === 'application' ? (
                                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                              ) : (
                                <MessageSquare className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                              )}
                            </div>
                            <div className="flex-1">
                              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                                {item.title || item.subject}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {item.description || item.message}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                              {getStatusIcon(item.status)}
                              {item.status?.charAt(0).toUpperCase() + (item.status?.slice(1) || '').replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">No recent activity</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      Get started by submitting an application or grievance
                    </p>
                    <Link
                      to="/applications/new"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
                    >
                      <Plus className="w-4 h-4" />
                      New Application
                    </Link>
                  </div>
                )}
              </div>
              
              {(applications?.length > 0 || grievances?.length > 0) && (
                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                  <Link
                    to="/applications"
                    className="flex items-center justify-center gap-2 text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                  >
                    View All Activity
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
              </div>
              <div className="p-6 space-y-3">
                <Link
                  to="/applications/new"
                  className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <Plus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">New Application</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Submit a new application</p>
                  </div>
                </Link>
                
                <Link
                  to="/grievances/new"
                  className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                    <MessageSquare className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">New Grievance</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Register a complaint</p>
                  </div>
                </Link>
                
                <Link
                  to="/schemes"
                  className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                    <FileCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Browse Schemes</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">View government schemes</p>
                  </div>
                </Link>
                
                <Link
                  to="/profile"
                  className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">My Profile</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Manage account</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Latest Announcements */}
            {announcements && announcements.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Latest Announcements</h2>
                </div>
                <div className="p-6 space-y-4">
                  {announcements.slice(0, 3).map((announcement, index) => (
                    <Link
                      key={index}
                      to={`/announcements`}
                      className="block p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Megaphone className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2">
                            {announcement.title}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {announcement.createdAt ? new Date(announcement.createdAt).toLocaleDateString() : 'Recent'}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                  <Link
                    to="/announcements"
                    className="flex items-center justify-center gap-2 text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                  >
                    View All
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Featured Schemes */}
        {schemes && schemes.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Featured Schemes</h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Popular government schemes</p>
              </div>
              <Link
                to="/schemes"
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors font-medium"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {schemes.slice(0, 3).map((scheme) => (
                <Link
                  key={scheme._id}
                  to={`/schemes/${scheme._id}`}
                  className="group block bg-white dark:bg-gray-900 rounded-lg shadow-sm hover:shadow-lg transition-all border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  {scheme.image ? (
                    <div 
                      className="aspect-video w-full bg-cover bg-center group-hover:scale-105 transition-transform duration-300" 
                      style={{ backgroundImage: `url(${scheme.image})` }}
                    />
                  ) : (
                    <div className="aspect-video w-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <FileCheck className="w-12 h-12 text-primary" />
                    </div>
                  )}
                  <div className="p-6">
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full mb-2 inline-block">
                      {scheme.category?.replace('_', ' ')}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors mb-2 line-clamp-2">
                      {scheme.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {scheme.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
