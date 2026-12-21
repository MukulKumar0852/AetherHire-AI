
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../config/api";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingUserId, setDeletingUserId] = useState(null);

  const pageSize = 10;

  // Get currently logged-in user ID
  let currentUserId = null;

  try {
    const storedUser = localStorage.getItem("user");
    currentUserId = storedUser ? JSON.parse(storedUser)?.id : null;
  } catch {
    currentUserId = null;
  }

  // =========================
  // FETCH USERS
  // =========================
  const fetchUsers = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Your session has expired. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_BASE_URL}/admin/users/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            search: search.trim(),
            role: role || undefined,
            page,
            page_size: pageSize,
          },
        }
      );

      setUsers(response.data.users || []);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.total_pages || 0);
    } catch (err) {
      console.error("Admin users error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("Admin access required.");
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to load users. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [search, role, page]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(timeout);
  }, [fetchUsers]);

  // =========================
  // SEARCH AND FILTER
  // =========================
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
    setSuccess("");
  };

  const handleRoleChange = (value) => {
    setRole(value);
    setPage(1);
    setSuccess("");
  };

  // =========================
  // DELETE USER
  // =========================
  const handleDeleteUser = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${user.username} (${user.email})?`
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    try {
      setDeletingUserId(user.id);
      setError("");
      setSuccess("");

      await axios.delete(
        `${API_BASE_URL}/admin/users/${user.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess(
        `User "${user.username}" deleted successfully.`
      );

      // If the deleted user was the only user on this page,
      // move to the previous page.
      if (users.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchUsers();
      }
    } catch (err) {
      console.error("Delete user error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to delete user. Please try again."
      );
    } finally {
      setDeletingUserId(null);
    }
  };

  return (
    <div className="admin-users-page">

      {/* HEADER */}
      <div className="admin-users-header">
        <div>
          <h2>User Management</h2>
          <p>View and manage registered AetherHire users.</p>
        </div>

        <button
          className="admin-users-refresh"
          onClick={() => {
            setSuccess("");
            fetchUsers();
          }}
          disabled={loading || deletingUserId !== null}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      {/* SUMMARY */}
      <div className="admin-users-summary">
        <div className="admin-users-summary-card">
          <span>Total Users</span>
          <h3>{total}</h3>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="admin-users-toolbar">

        <input
          type="text"
          placeholder="Search username or email..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />

        <select
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="user">Regular Users</option>
          <option value="admin">Administrators</option>
        </select>

      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="admin-users-error">
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="admin-users-success">
          {success}
        </div>
      )}

      {/* USERS TABLE */}
      <div className="admin-users-table-wrapper">
        <table className="admin-users-table">

          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="admin-users-empty">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="5" className="admin-users-empty">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>

                  <td>{user.username}</td>

                  <td>{user.email}</td>

                  <td>
                    <span
                      className={`admin-user-role ${
                        user.role === "admin"
                          ? "admin-role"
                          : "regular-role"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td>
                    <button
                      className="admin-users-delete"
                      onClick={() => handleDeleteUser(user)}
                      disabled={
                        deletingUserId !== null ||
                        Number(user.id) === Number(currentUserId)
                      }
                      title={
                        Number(user.id) === Number(currentUserId)
                          ? "You cannot delete your own account"
                          : "Delete this user"
                      }
                    >
                      {deletingUserId === user.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>

      {/* PAGINATION */}
      <div className="admin-users-pagination">
        <span>
          Showing {users.length} of {total} users
        </span>

        <div>
          <button
            onClick={() => setPage((previous) => previous - 1)}
            disabled={
              page <= 1 ||
              loading ||
              deletingUserId !== null
            }
          >
            Previous
          </button>

          <span>
            Page {page} of {Math.max(totalPages, 1)}
          </span>

          <button
            onClick={() => setPage((previous) => previous + 1)}
            disabled={
              page >= totalPages ||
              loading ||
              deletingUserId !== null
            }
          >
            Next
          </button>
        </div>
      </div>

    </div>
  );
}

export default AdminUsers;
