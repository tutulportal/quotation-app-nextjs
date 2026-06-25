"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Database, 
  Download, 
  Trash2, 
  RefreshCw, 
  UploadCloud, 
  AlertTriangle, 
  Loader2, 
  FileSpreadsheet, 
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { 
  createBackup, 
  listBackups, 
  deleteBackup, 
  restoreBackup, 
  restoreFromUpload 
} from "@/features/backup/actions";

interface BackupFile {
  filename: string;
  size: number;
  createdAt: Date;
}

export default function BackupSettings() {
  const { showToast } = useToast();
  const [backups, setBackups] = useState<BackupFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load backups list
  const loadBackups = async () => {
    try {
      setLoading(true);
      const list = await listBackups();
      // Ensure createdAt is parsed as a Date object in client state
      const formattedList = list.map((item) => ({
        ...item,
        createdAt: new Date(item.createdAt),
      }));
      setBackups(formattedList);
    } catch (err: any) {
      showToast(err.message || "Failed to load backups list", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBackups();
  }, []);

  // Format bytes to readable size
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(2)} MB`;
  };

  // Format backup date/time
  const formatDateTime = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date);
  };

  // Format file type labels
  const getBackupLabel = (filename: string) => {
    if (filename.startsWith("safety-auto-backup")) {
      return { text: "Safety Auto", class: "bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border-amber-200 dark:border-amber-900/30" };
    }
    if (filename.startsWith("uploaded-backup")) {
      return { text: "Uploaded File", class: "bg-blue-100 dark:bg-blue-950/40 text-blue-800 dark:text-blue-400 border-blue-200 dark:border-blue-900/30" };
    }
    return { text: "Manual", class: "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-450 border-emerald-200 dark:border-emerald-900/30" };
  };

  // Trigger new manual backup
  const handleCreateBackup = async () => {
    setActionLoading(true);
    try {
      const res = await createBackup();
      if (res.success) {
        showToast(`Backup ${res.filename} created successfully.`, "success");
        await loadBackups();
      }
    } catch (err: any) {
      showToast(err.message || "Failed to create database backup", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Download backup file
  const handleDownload = (filename: string) => {
    window.open(`/api/settings/backup?filename=${encodeURIComponent(filename)}`, "_blank");
    showToast(`Downloading ${filename}...`, "info");
  };

  // Delete backup file
  const handleDelete = async (filename: string) => {
    if (!confirm(`Are you absolutely sure you want to permanently delete the backup file "${filename}"?`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await deleteBackup(filename);
      if (res.success) {
        showToast("Backup deleted successfully.", "success");
        await loadBackups();
      }
    } catch (err: any) {
      showToast(err.message || "Failed to delete backup file", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Restore database from selected backup file
  const handleRestore = async (filename: string) => {
    const doubleConfirmMessage = 
      `WARNING: Restoring the database will overwrite ALL current data (quotations, clients, user logs, products). \n\n` +
      `Before proceeding, we will automatically save a safety auto-backup of your current state. \n\n` +
      `Are you sure you want to restore the database to "${filename}"?`;

    if (!confirm(doubleConfirmMessage) || !confirm("Final Confirmation: Do you want to proceed with database replacement? This action cannot be undone.")) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await restoreBackup(filename);
      if (res.success) {
        showToast(`Database restored successfully from ${filename}. A safety backup was saved as ${res.safetyBackup}.`, "success");
        await loadBackups();
        // Wait a brief second and refresh the page to reload database context
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    } catch (err: any) {
      showToast(err.message || "Failed to restore database", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Restore database from local file upload
  const handleUploadRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".db")) {
      showToast("Invalid file type. Please upload a SQLite database file (.db).", "warning");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const confirmMessage = 
      `CRITICAL WARNING: You are uploading a database backup file to RESTORE. \n` +
      `This will completely replace the current application database with the uploaded file. \n\n` +
      `A safety auto-backup of your current database will be saved. \n\n` +
      `Do you want to proceed and overwrite the database with "${file.name}"?`;

    if (!confirm(confirmMessage) || !confirm("Final Warning: Proceed with replacing database with uploaded file?")) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await restoreFromUpload(formData);
      if (res.success) {
        showToast(`Database restored successfully from uploaded file! Safety backup created as ${res.safetyBackup}.`, "success");
        await loadBackups();
        if (fileInputRef.current) fileInputRef.current.value = "";
        
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    } catch (err: any) {
      showToast(err.message || "Failed to upload and restore database", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-100 dark:border-emerald-900/20 text-emerald-600 dark:text-emerald-500 shrink-0">
            <Database className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Database Backup & Recovery
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Create offline snapshots of your system's SQLite database. You can download backups to your local machine, delete obsolete records, or upload a backup file to restore your entire database state (including users, quotations, settings, products, and categories).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {/* Create Backup Action Button */}
          <button
            type="button"
            onClick={handleCreateBackup}
            disabled={actionLoading || uploading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/50 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
          >
            {actionLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Database className="h-3.5 w-3.5" />
            )}
            Create Database Snapshot
          </button>

          {/* Upload Backup Action Button */}
          <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-50 text-zinc-800 dark:text-zinc-250 rounded-xl text-xs font-bold transition-all border border-zinc-200 dark:border-zinc-700 cursor-pointer">
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <UploadCloud className="h-3.5 w-3.5" />
            )}
            Upload & Restore Database
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleUploadRestore}
              accept=".db"
              disabled={actionLoading || uploading}
              className="hidden"
            />
          </label>

          {/* Refresh List Button */}
          <button
            type="button"
            onClick={loadBackups}
            disabled={actionLoading || uploading}
            className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all cursor-pointer"
            title="Refresh backups list"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Critical Warnings Notice Banner */}
      <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/40 dark:border-amber-900/30 rounded-xl flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1 text-amber-800 dark:text-amber-400">
          <span className="font-bold">Recovery Information & Safeguards</span>
          <p className="leading-relaxed">
            Overwriting the database will immediately terminate any active administrative tasks. When performing database restoration, the system automatically creates a **safety auto-backup** file first, allowing you to undo accidental overrides.
          </p>
        </div>
      </div>

      {/* Backups List Table Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            Available Database Snapshots
          </h3>
          <span className="text-[10px] bg-zinc-100 dark:bg-zinc-850 px-2 py-0.5 border border-zinc-200 dark:border-zinc-750 font-bold rounded text-zinc-500">
            {backups.length} Files
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-zinc-400">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
            <span className="text-xs font-medium">Retrieving database files...</span>
          </div>
        ) : backups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-zinc-400 text-center">
            <FileSpreadsheet className="h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <span className="text-xs font-bold text-zinc-600 dark:text-zinc-450 mt-1">No Backups Found</span>
            <span className="text-[10px] max-w-[280px]">
              No backup snapshot files are present inside the <code className="font-mono bg-zinc-50 dark:bg-zinc-950 px-1 py-0.5 border border-zinc-150 dark:border-zinc-850 rounded">backups/</code> directory yet. Click the snapshot button to create one.
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-950 text-zinc-500 uppercase font-semibold border-b border-zinc-200 dark:border-zinc-800 tracking-wider">
                  <th className="px-5 py-3 font-semibold">Backup Filename</th>
                  <th className="px-5 py-3 font-semibold w-32 text-center">Type</th>
                  <th className="px-5 py-3 font-semibold w-28 text-right">File Size</th>
                  <th className="px-5 py-3 font-semibold w-48">Creation Timestamp</th>
                  <th className="px-5 py-3 w-40 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850">
                {backups.map((backup) => {
                  const label = getBackupLabel(backup.filename);
                  return (
                    <tr key={backup.filename} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-950/20 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-zinc-750 dark:text-zinc-300 font-semibold truncate max-w-xs">
                        {backup.filename}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`inline-block px-2 py-0.5 border rounded text-[9px] font-bold uppercase tracking-wider ${label.class}`}>
                          {label.text}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-medium text-zinc-600 dark:text-zinc-400">
                        {formatSize(backup.size)}
                      </td>
                      <td className="px-5 py-3.5 text-zinc-550 dark:text-zinc-400 font-medium">
                        {formatDateTime(backup.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          {/* Download */}
                          <button
                            type="button"
                            onClick={() => handleDownload(backup.filename)}
                            disabled={actionLoading || uploading}
                            className="p-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-450 rounded-md border border-transparent hover:border-emerald-100 dark:hover:border-emerald-900/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Download file"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          
                          {/* Restore */}
                          <button
                            type="button"
                            onClick={() => handleRestore(backup.filename)}
                            disabled={actionLoading || uploading}
                            className="p-1.5 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-zinc-400 hover:text-amber-600 dark:hover:text-amber-450 rounded-md border border-transparent hover:border-amber-100 dark:hover:border-amber-900/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Restore database to this state"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => handleDelete(backup.filename)}
                            disabled={actionLoading || uploading}
                            className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-500 rounded-md border border-transparent hover:border-rose-100 dark:hover:border-rose-900/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Delete snapshot file"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
