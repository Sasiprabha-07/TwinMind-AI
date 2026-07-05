import React, { useState, useEffect } from 'react';
import { Database, Server, RefreshCw, CheckCircle2, AlertTriangle, HelpCircle, X, Terminal, Copy, Check } from 'lucide-react';

interface DBStatus {
  configured: boolean;
  connected: boolean;
  error: string | null;
  config: {
    host: string;
    port: number;
    user: string;
    database: string;
    hasPassword?: boolean;
  };
}

interface DBConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DBConfigModal({ isOpen, onClose }: DBConfigModalProps) {
  const [status, setStatus] = useState<DBStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [host, setHost] = useState('');
  const [port, setPort] = useState(3306);
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [database, setDatabase] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/db-status');
      const data = await res.json();
      setStatus(data);
      if (data.config) {
        setHost(data.config.host || 'localhost');
        setPort(data.config.port || 3306);
        setUser(data.config.user || 'root');
        setDatabase(data.config.database || 'student_twin_db');
      }
    } catch (err) {
      console.error('Failed to load database status:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      setMessage(null);
    }
  }, [isOpen]);

  const handleTestAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/db-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host, port: Number(port), user, password, database }),
      });
      const data = await res.json();
      setStatus(data.status);

      if (data.success) {
        setMessage({ type: 'success', text: 'Successfully connected and saved MySQL configuration!' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to connect to MySQL database.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Connection test request failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMigrate = async () => {
    if (!status?.connected) return;
    setIsMigrating(true);
    setMessage(null);

    try {
      const res = await fetch('/api/db-migrate', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        const total = Object.values(data.migratedCounts || {}).reduce((a: any, b: any) => a + b, 0);
        setMessage({
          type: 'success',
          text: `Data migration completed successfully! Migrated ${total} records across tables: ${JSON.stringify(data.migratedCounts)}`,
        });
      } else {
        setMessage({ type: 'error', text: data.error || 'Migration failed.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Migration request failed.' });
    } finally {
      setIsMigrating(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  if (!isOpen) return null;

  const dockerCommand = `docker run --name mysql-twin-db \\
  -e MYSQL_ROOT_PASSWORD=your_password \\
  -e MYSQL_DATABASE=student_twin_db \\
  -p 3306:3306 -d mysql:latest`;

  const sqlSetup = `CREATE DATABASE IF NOT EXISTS student_twin_db;`;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">MySQL Database Settings</h3>
              <p className="text-xs text-slate-400">Configure connection & migrate digital twin data</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Current Connection Banner */}
          {status && (
            <div className={`p-4 rounded-2xl border flex items-start gap-3.5 transition-all ${
              status.connected 
                ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-300' 
                : 'bg-amber-950/20 border-amber-500/20 text-amber-300'
            }`}>
              {status.connected ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
              )}
              <div className="flex-1 space-y-1">
                <h4 className="text-sm font-semibold text-white">
                  {status.connected ? 'Connected to MySQL Database' : 'Running on Local JSON Mode (Fallback)'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {status.connected 
                    ? `Active on ${status.config.user}@${status.config.host}:${status.config.port}/${status.config.database}. All actions are writing live SQL queries.`
                    : status.error || 'No MySQL connection configured. Student profiles, study plans, chats, and AI reports are being persisted in local JSON files.'}
                </p>
                {status.connected && (
                  <button
                    onClick={handleMigrate}
                    disabled={isMigrating}
                    className="mt-2.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isMigrating ? 'animate-spin' : ''}`} />
                    <span>{isMigrating ? 'Migrating data...' : 'Migrate JSON Data to MySQL'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Configuration Form & Guides split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Connection Parameters Form */}
            <form onSubmit={handleTestAndSave} className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Server className="w-4 h-4 text-indigo-400" />
                <span>Connection Parameters</span>
              </h4>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Database Host</label>
                  <input
                    type="text"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    placeholder="localhost"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Database Name</label>
                    <input
                      type="text"
                      value={database}
                      onChange={(e) => setDatabase(e.target.value)}
                      placeholder="student_twin_db"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Port</label>
                    <input
                      type="number"
                      value={port}
                      onChange={(e) => setPort(Number(e.target.value))}
                      placeholder="3306"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 text-center"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Username</label>
                  <input
                    type="text"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="root"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl cursor-pointer shadow-lg shadow-indigo-600/15 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span>{isLoading ? 'Testing & Saving...' : 'Save & Test Connection'}</span>
              </button>
            </form>

            {/* Set Up Tutorial */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-400" />
                <span>How to run locally?</span>
              </h4>

              <div className="space-y-4 text-xs leading-relaxed text-slate-400">
                <div className="space-y-1">
                  <p className="font-semibold text-white">Docker (Recommended)</p>
                  <p>Run MySQL with this simple Docker command:</p>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 font-mono text-[10px] relative">
                    <button
                      onClick={() => handleCopy(dockerCommand, 'docker')}
                      className="absolute top-2 right-2 text-slate-500 hover:text-slate-300"
                    >
                      {copiedText === 'docker' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <pre className="overflow-x-auto text-slate-300 pr-6">{dockerCommand}</pre>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="font-semibold text-white">Local MySQL / XAMPP</p>
                  <p>Open phpMyAdmin or MySQL CLI and run:</p>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 font-mono text-[10px] relative">
                    <button
                      onClick={() => handleCopy(sqlSetup, 'sql')}
                      className="absolute top-2 right-2 text-slate-500 hover:text-slate-300"
                    >
                      {copiedText === 'sql' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <pre className="text-slate-300 pr-6">{sqlSetup}</pre>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Tables will auto-migrate and generate instantly once connection is authenticated!
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Message Alert Banner */}
          {message && (
            <div className={`p-4 rounded-xl border flex gap-3 text-xs ${
              message.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
            }`}>
              <div className="flex-1">
                <span className="font-bold">{message.type === 'success' ? 'Success: ' : 'Error: '}</span>
                <span>{message.text}</span>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-900/30">
          <span className="text-[10px] text-slate-500 font-mono">Status: Connected to Node Server</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold rounded-lg cursor-pointer transition-all"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
