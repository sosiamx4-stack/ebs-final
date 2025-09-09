"use client";

import { useQuery } from "@tanstack/react-query";
import { adminAPI } from "@/lib/api";
import Card from "@/components/ui/Card";
import {
  Users,
  FileText,
  Calendar,
  MessageSquare,
  TrendingUp,
  Eye,
  CheckCircle,
  Clock,
} from "lucide-react";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => adminAPI.getDashboard(),
  });

  const dashboardStats = stats?.data?.data || {};

  const statCards = [
    {
      title: "Total Users",
      value: dashboardStats.users || 0,
      icon: Users,
      color: "bg-blue-500",
      description: `${dashboardStats.activeUsers || 0} active users`,
    },
    {
      title: "News Articles",
      value: dashboardStats.newsArticles || 0,
      icon: FileText,
      color: "bg-green-500",
      description: `${dashboardStats.publishedArticles || 0} published`,
    },
    {
      title: "Events",
      value: dashboardStats.events || 0,
      icon: Calendar,
      color: "bg-purple-500",
      description: `${dashboardStats.upcomingEvents || 0} upcoming`,
    },
    {
      title: "Contact Messages",
      value: dashboardStats.contactMessages || 0,
      icon: MessageSquare,
      color: "bg-orange-500",
      description: `${dashboardStats.unreadMessages || 0} unread`,
    },
    {
      title: "Active Partners",
      value: dashboardStats.partners || 0,
      icon: TrendingUp,
      color: "bg-indigo-500",
      description: "Partnership organizations",
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">
            Welcome to the Ethiopian EBIMS Society admin panel
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <Card.Content>
                <div className="h-20 bg-gray-200 rounded"></div>
              </Card.Content>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">
          Welcome to the Ethiopian EBIMS Society admin panel
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <Card.Content>
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-500">{stat.description}</p>
                </div>
              </div>
            </Card.Content>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-900">
              Quick Actions
            </h3>
          </Card.Header>
          <Card.Content>
            <div className="space-y-3">
              <QuickActionItem
                icon={FileText}
                title="Create News Article"
                description="Add a new news post to the media section"
                href="/admin/media?tab=news&action=create"
              />
              <QuickActionItem
                icon={Calendar}
                title="Add Event"
                description="Create a new upcoming event"
                href="/admin/home?tab=events&action=create"
              />
              <QuickActionItem
                icon={Users}
                title="Manage Team"
                description="Update governing body members"
                href="/admin/about?tab=team"
              />
              <QuickActionItem
                icon={MessageSquare}
                title="View Messages"
                description="Check new contact form submissions"
                href="/admin/contact?tab=messages"
              />
            </div>
          </Card.Content>
        </Card>

        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Activity
            </h3>
          </Card.Header>
          <Card.Content>
            <div className="space-y-3">
              <ActivityItem
                icon={CheckCircle}
                title="System Status"
                description="All systems operational"
                time="Just now"
                status="success"
              />
              <ActivityItem
                icon={Eye}
                title="Content Management"
                description="Ready for content updates"
                time="2 min ago"
                status="info"
              />
              <ActivityItem
                icon={Clock}
                title="Database"
                description="Last backup completed successfully"
                time="1 hour ago"
                status="success"
              />
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}

function QuickActionItem({ icon: Icon, title, description, href }) {
  return (
    <a
      href={href}
      className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
    >
      <Icon className="h-5 w-5 text-gray-400" />
      <div className="ml-3">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
    </a>
  );
}

function ActivityItem({ icon: Icon, title, description, time, status }) {
  const statusColors = {
    success: "text-green-500",
    info: "text-blue-500",
    warning: "text-yellow-500",
    error: "text-red-500",
  };

  return (
    <div className="flex items-center">
      <Icon className={`h-5 w-5 ${statusColors[status]}`} />
      <div className="ml-3 flex-1">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <span className="text-xs text-gray-400">{time}</span>
    </div>
  );
}
