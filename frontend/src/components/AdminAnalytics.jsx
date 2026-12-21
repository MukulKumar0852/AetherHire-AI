
import { useEffect, useState } from "react";
import axios from "axios";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import API_BASE_URL from "../config/api";

function AdminAnalytics() {
  const [overview, setOverview] = useState(null);
  const [usage, setUsage] = useState(null);
  const [activities, setActivities] = useState([]);

  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Your session has expired. Please log in again.");
      setLoading(false);
      return;
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    try {
      setLoading(true);
      setError("");

      const [overviewResponse, usageResponse, activityResponse] =
        await Promise.all([
          axios.get(
            `${API_BASE_URL}/admin/analytics/overview`,
            config
          ),
          axios.get(
            `${API_BASE_URL}/admin/analytics/usage?days=${days}`,
            config
          ),
          axios.get(
            `${API_BASE_URL}/admin/analytics/activity?limit=20`,
            config
          ),
        ]);

      setOverview(overviewResponse.data);
      setUsage(usageResponse.data);
      setActivities(
        Array.isArray(activityResponse.data.activities)
          ? activityResponse.data.activities
          : []
      );
    } catch (err) {
      console.error("Admin analytics error:", err);

      if (err.response?.status === 403) {
        setError("Admin access required.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to load analytics. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [days]);

  const formatEventName = (eventType) => {
    const names = {
      user_registered: "User Registered",
      user_login: "User Login",
      resume_analysis: "Resume Analysis",
      chat_interaction: "AI Assistant",
      interview_questions: "Interview Questions",
      roadmap_generated: "Career Roadmap",
    };

    return names[eventType] ||
      eventType?.replaceAll("_", " ") ||
      "Unknown Activity";
  };

  const formatDate = (value) => {
    if (!value) return "Unknown";

    return new Date(
      value.endsWith("Z") ? value : `${value}Z`
    ).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const featureUsage = usage?.feature_usage || {};

  const featureLabels = {
    resume_analysis: "Resume Analysis",
    chat_interaction: "AI Assistant",
    interview_questions: "Interview Questions",
    roadmap_generated: "Career Roadmap",
  };

  const dailyUsage = (usage?.daily_usage || []).map((item) => ({
    ...item,
    date: item.date
      ? new Date(`${item.date}T00:00:00`).toLocaleDateString(
          "en-IN",
          { day: "2-digit", month: "short" }
        )
      : "",
  }));

  if (loading && !overview) {
    return (
      <div className="admin-analytics-page">
        <div className="analytics-message">
          Loading admin analytics...
        </div>
      </div>
    );
  }

  return (
    <div className="admin-analytics-page">

      <div className="admin-analytics-header">
        <div>
          <h2>Admin Analytics</h2>
          <p>
            Monitor users, feature usage and recent platform activity.
          </p>
        </div>

        <button
          className="analytics-refresh-btn"
          onClick={fetchAnalytics}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh Analytics"}
        </button>
      </div>

      {error && (
        <div className="analytics-error">
          {error}
        </div>
      )}

      {overview && (
        <>
          <div className="analytics-overview-grid">

            <div className="analytics-stat-card">
              <span>Total Users</span>
              <strong>{overview.total_users ?? 0}</strong>
              <small>Registered platform accounts</small>
            </div>

            <div className="analytics-stat-card">
              <span>Active Users</span>
              <strong>{overview.active_users_30d ?? 0}</strong>
              <small>Users with tracked activity in 30 days</small>
            </div>

            <div className="analytics-stat-card">
              <span>Tracked Registrations</span>
              <strong>{overview.tracked_registrations ?? 0}</strong>
              <small>Registration events recorded</small>
            </div>

            <div className="analytics-stat-card">
              <span>Tracked Logins</span>
              <strong>{overview.tracked_logins ?? 0}</strong>
              <small>Login events recorded</small>
            </div>

            <div className="analytics-stat-card">
              <span>Contact Requests</span>
              <strong>{overview.total_contact_requests ?? 0}</strong>
              <small>Total received inquiries</small>
            </div>

            <div className="analytics-stat-card">
              <span>Pending Requests</span>
              <strong>{overview.pending_contact_requests ?? 0}</strong>
              <small>Awaiting resolution</small>
            </div>

          </div>

          <p className="analytics-note">
            Registration and login figures represent tracked events,
            not necessarily all historical registrations and logins.
          </p>
        </>
      )}

      <section className="analytics-section">

        <div className="analytics-section-header">
          <div>
            <h3>Feature Usage</h3>
            <p>Platform feature activity over the selected period.</p>
          </div>

          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Analytics period"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>

        {usage && (
          <>
            <div className="analytics-total">
              Total feature events:
              <strong>{usage.total_feature_events ?? 0}</strong>
            </div>

            <div className="analytics-feature-grid">
              {Object.entries(featureLabels).map(([key, label]) => (
                <div className="analytics-feature-card" key={key}>
                  <span>{label}</span>
                  <strong>{featureUsage[key] ?? 0}</strong>
                </div>
              ))}
            </div>

            <div className="analytics-chart-container">
              <h3>Daily Feature Activity</h3>

              {dailyUsage.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={dailyUsage}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#334155"
                    />
                    <XAxis
                      dataKey="date"
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#111827",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                        color: "#f8fafc",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      name="Feature Events"
                      stroke="#38bdf8"
                      fill="#0ea5e9"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="analytics-message">
                  No usage data available for this period.
                </div>
              )}
            </div>
          </>
        )}
      </section>

      <section className="analytics-section">

        <div className="analytics-section-header">
          <div>
            <h3>Recent Activity</h3>
            <p>Latest recorded events across the platform.</p>
          </div>
        </div>

        {activities.length > 0 ? (
          <div className="analytics-activity-list">
            {activities.map((activity) => (
              <div
                className="analytics-activity-item"
                key={activity.id}
              >
                <div className="analytics-activity-details">
                  <strong>
                    {formatEventName(activity.event_type)}
                  </strong>
                  <span>
                    {activity.username || "Unknown User"}
                  </span>
                </div>

                <time>
                  {formatDate(activity.created_at)}
                </time>
              </div>
            ))}
          </div>
        ) : (
          <div className="analytics-message">
            No recent activity recorded.
          </div>
        )}

      </section>

    </div>
  );
}

export default AdminAnalytics;
