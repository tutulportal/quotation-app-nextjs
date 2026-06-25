"use client";

import { useState, useEffect } from "react";
import { 
  UserPlus, 
  Trash2, 
  Edit2, 
  Key, 
  Loader2, 
  ShieldAlert, 
  Check, 
  X, 
  UserCheck 
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { 
  getUsers, 
  createUser, 
  updateUser, 
  deleteUser 
} from "@/features/users/actions";

interface User {
  id: string;
  username: string;
  name: string | null;
  role: string;
  createdAt: Date;
}

export default function UserAccounts() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { showToast } = useToast();

  // Dialog / Edit states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [resettingPasswordUser, setResettingPasswordUser] = useState<User | null>(null);

  // Form inputs
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("sales");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      // Parse dates safely
      const parsed = data.map((u: any) => ({
        ...u,
        createdAt: new Date(u.createdAt)
      }));
      setUsers(parsed);
    } catch (error: any) {
      showToast(error.message || "Failed to load user accounts", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return showToast("Username is required", "warning");
    if (password.length < 6) return showToast("Password must be at least 6 characters", "warning");

    setActionLoading(true);
    try {
      await createUser({
        username,
        name,
        password,
        role
      });
      showToast("User account created successfully", "success");
      // Reset inputs
      setUsername("");
      setName("");
      setPassword("");
      setRole("sales");
      setShowAddForm(false);
      fetchUsers();
    } catch (error: any) {
      showToast(error.message || "Failed to create user", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!username.trim()) return showToast("Username is required", "warning");

    setActionLoading(true);
    try {
      await updateUser(editingUser.id, {
        username,
        name,
        role
      });
      showToast("User account updated successfully", "success");
      setEditingUser(null);
      fetchUsers();
    } catch (error: any) {
      showToast(error.message || "Failed to update user", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingPasswordUser) return;
    if (password.length < 6) return showToast("Password must be at least 6 characters", "warning");

    setActionLoading(true);
    try {
      await updateUser(resettingPasswordUser.id, {
        username: resettingPasswordUser.username,
        name: resettingPasswordUser.name || "",
        role: resettingPasswordUser.role,
        password
      });
      showToast(`Password updated successfully for ${resettingPasswordUser.username}`, "success");
      setResettingPasswordUser(null);
      setPassword("");
    } catch (error: any) {
      showToast(error.message || "Failed to reset password", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string, username: string) => {
    if (!confirm(`Are you sure you want to delete user account "${username}"?`)) return;

    try {
      await deleteUser(id);
      showToast("User account deleted successfully", "success");
      fetchUsers();
    } catch (error: any) {
      showToast(error.message || "Failed to delete user", "error");
    }
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    setUsername(user.username);
    setName(user.name || "");
    setRole(user.role);
    setShowAddForm(false);
    setResettingPasswordUser(null);
  };

  const openResetPassword = (user: User) => {
    setResettingPasswordUser(user);
    setPassword("");
    setEditingUser(null);
    setShowAddForm(false);
  };

  const getRoleBadge = (roleName: string) => {
    switch (roleName) {
      case "admin":
        return "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/80";
      case "manager":
        return "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/80";
      default:
        return "bg-zinc-50 dark:bg-zinc-800/50 text-zinc-650 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700/80";
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-3">
        <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
        <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">
          Loading user list...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upper header section */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            User Account Registries
          </h3>
          <p className="text-xs text-zinc-500">
            Create, edit, and assign roles for office administrators, managers, and sales representatives.
          </p>
        </div>

        {!showAddForm && !editingUser && !resettingPasswordUser && (
          <button
            type="button"
            onClick={() => {
              setShowAddForm(true);
              setUsername("");
              setName("");
              setPassword("");
              setRole("sales");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add New User
          </button>
        )}
      </div>

      {/* Add User Form Drawer */}
      {showAddForm && (
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <UserPlus className="h-4 w-4 text-emerald-500" />
              Add User Registry
            </h4>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-zinc-500 mb-1">Username *</label>
              <input
                type="text"
                placeholder="e.g. twbd_sales"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200 font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-500 mb-1">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Shafiul Islam"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-500 mb-1">Password *</label>
              <input
                type="password"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200 font-mono"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-500 mb-1">System Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200 cursor-pointer"
              >
                <option value="sales">Sales Representative</option>
                <option value="manager">Manager</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex items-center justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-3 mt-1">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3.5 py-1.5 border border-zinc-200 dark:border-zinc-800 text-zinc-650 hover:bg-zinc-100 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold"
              >
                {actionLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Register Account
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit User Details Form */}
      {editingUser && (
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Edit2 className="h-4 w-4 text-emerald-500" />
              Edit Profile: {editingUser.username}
            </h4>
            <button type="button" onClick={() => setEditingUser(null)} className="text-zinc-400 hover:text-zinc-600">
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleUpdate} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-zinc-500 mb-1">Username *</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200 font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-500 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-500 mb-1">System Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200 cursor-pointer"
              >
                <option value="sales">Sales Representative</option>
                <option value="manager">Manager</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex items-center justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-3 mt-1">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-3.5 py-1.5 border border-zinc-200 dark:border-zinc-800 text-zinc-650 hover:bg-zinc-100 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold"
              >
                {actionLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Password Form */}
      {resettingPasswordUser && (
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Key className="h-4 w-4 text-rose-500" />
              Reset User Password: {resettingPasswordUser.username}
            </h4>
            <button type="button" onClick={() => setResettingPasswordUser(null)} className="text-zinc-400 hover:text-zinc-600">
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleResetPassword} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-zinc-500 mb-1">New Password *</label>
              <input
                type="password"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-800 dark:text-zinc-200 font-mono"
                required
                autoFocus
              />
            </div>

            <div className="sm:col-span-2 flex items-center justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-3 mt-1">
              <button
                type="button"
                onClick={() => setResettingPasswordUser(null)}
                className="px-3.5 py-1.5 border border-zinc-200 dark:border-zinc-800 text-zinc-650 hover:bg-zinc-100 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-semibold"
              >
                {actionLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Reset Password
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users table list */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-950 text-zinc-500 font-bold uppercase border-b border-zinc-200 dark:border-zinc-800 tracking-wider">
                <th className="px-6 py-3.5">User</th>
                <th className="px-6 py-3.5 w-32">Username</th>
                <th className="px-6 py-3.5 w-28 text-center">Role</th>
                <th className="px-6 py-3.5 w-40">Created At</th>
                <th className="px-6 py-3.5 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-medium">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20">
                  <td className="px-6 py-4 flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-bold text-zinc-750 dark:text-zinc-300">
                      {u.name ? u.name.charAt(0).toUpperCase() : u.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">{u.name || "No Display Name"}</div>
                      <div className="text-[10px] text-zinc-400">ID: {u.id}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-zinc-750 dark:text-zinc-200">
                    @{u.username}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${getRoleBadge(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-500 font-semibold">
                    {u.createdAt.toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric"
                    })}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-450 hover:text-zinc-800 rounded transition-all"
                        title="Edit profile details"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => openResetPassword(u)}
                        className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-450 hover:text-rose-500 rounded transition-all"
                        title="Change user password"
                      >
                        <Key className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(u.id, u.username)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-400 hover:text-rose-600 rounded transition-all"
                        title="Delete user account"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
