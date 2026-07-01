import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Upload, Briefcase, Zap, Home, X } from 'lucide-react';
import { PortfolioData } from '../types';

export default function Admin() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [newSkill, setNewSkill] = useState({ year: '', title: '', desc: '' });
  const [newProj, setNewProj] = useState({ title: '', githubUrl: '', img: '', span: 'md:col-span-1' });
  const [badgeInput, setBadgeInput] = useState('');
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState('');
  const [systemLogs, setSystemLogs] = useState<string[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = sessionStorage.getItem('admin_auth') === 'true';
      
      if (!isAuth) {
        navigate('/login');
        return;
      }

      setAuthenticated(true);
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        const res = await fetch('/api/portfolio', { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Data fetch failed (${res.status}): ${text.slice(0, 50)}`);
        }
        
        const json = await res.json();
        setData(json);

        // Fetch health logs too
        const healthRes = await fetch('/api/health');
        if (healthRes.ok) {
          const health = await healthRes.json();
          setSystemLogs(health.logs || []);
        }
      } catch (err: any) {
        console.error('[Admin] Init Error:', err);
        setFetchError(err.name === 'AbortError' ? 'Connection Timeout. Server took too long.' : err.message);
      }
    };

    checkAuth();
  }, [navigate]);

  const refreshLogs = async () => {
    const healthRes = await fetch('/api/health');
    if (healthRes.ok) {
      const health = await healthRes.json();
      setSystemLogs(health.logs || []);
    }
  };

  const logout = () => {
    sessionStorage.removeItem('admin_auth');
    navigate('/login');
  };

  const uploadToCloudinary = async (file: File) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      alert("Cloudinary not configured! Please provide VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.");
      throw new Error("Missing Cloudinary config");
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Upload failed');
      return data.secure_url;
    } catch (err: any) {
      console.error('Cloudinary Error:', err);
      alert(err.message);
      throw err;
    }
  };

  const handleCVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setData({ ...data, about: { ...data.about, cvUrl: url } });
    } catch (err) {}
    setUploading(false);
  };

  const handleProfileImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setData({ ...data, about: { ...data.about, imageUrl: url } });
    } catch (err) {}
    setUploading(false);
  };

  const handleProjectImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setNewProj({ ...newProj, img: url });
    } catch (err) {}
    setUploading(false);
  };

  const updateAbout = async () => {
    setLoading(true);
    try {
      await fetch('/api/admin/update-about', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.about)
      });
    } catch (e) {
      console.error('Update About Error:', e);
    }
    setLoading(false);
  };

  const addBadge = () => {
    if (!badgeInput) return;
    const badges = [...(data.about.badges || []), badgeInput];
    setData({ ...data, about: { ...data.about, badges } });
    setBadgeInput('');
  };

  const removeBadge = (badge: string) => {
    const badges = data.about.badges.filter((b: string) => b !== badge);
    setData({ ...data, about: { ...data.about, badges } });
  };

  const addSkill = async () => {
    if (!newSkill.year || !newSkill.title) return;
    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSkill)
      });
      const skill = await res.json();
      setData({ ...data, skills: [...data.skills, skill] });
      setNewSkill({ year: '', title: '', desc: '' });
    } catch (e) {
      console.error('Add Skill Error:', e);
    }
  };

  const deleteSkill = async (id: string) => {
    try {
      await fetch(`/api/admin/skills/${id}`, { method: 'DELETE' });
      setData({ ...data, skills: data.skills.filter((s: any) => s.id !== id) });
    } catch (e) {
      console.error('Delete Skill Error:', e);
    }
  };

  const addProject = async () => {
    if (!newProj.title || !newProj.githubUrl) return;
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProj)
      });
      const proj = await res.json();
      setData({ ...data, projects: [...data.projects, proj] });
      setNewProj({ title: '', githubUrl: '', img: '', span: 'md:col-span-1' });
    } catch (e) {
      console.error('Add Project Error:', e);
    }
  };

  const deleteProject = async (id: string) => {
    try {
      await fetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
      setData({ ...data, projects: data.projects.filter((p: any) => p.id !== id) });
    } catch (e) {
      console.error('Delete Project Error:', e);
    }
  };

  if (!authenticated && !fetchError) return (
    <div className="h-screen flex flex-col items-center justify-center bg-background text-foreground space-y-4">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      <div className="font-mono text-sm tracking-tighter animate-pulse">Verifying Access...</div>
    </div>
  );

  if (fetchError) return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-background text-foreground">
      <div className="bg-card p-8 rounded-3xl border border-red-500/20 text-center space-y-4 max-w-sm">
        <div className="text-red-500 font-bold">Data Fetch Failed</div>
        <div className="text-sm text-muted-foreground font-mono">{fetchError}</div>
        <button onClick={() => window.location.reload()} className="w-full py-2 bg-secondary rounded-xl text-xs uppercase tracking-widest font-black cursor-pointer">Retry Connection</button>
        <button onClick={logout} className="w-full py-2 text-xs text-muted-foreground underline cursor-pointer">Back to Login</button>
      </div>
    </div>
  );

  if (!data) return (
    <div className="h-screen flex flex-col items-center justify-center bg-background text-foreground space-y-6">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      <div className="text-center space-y-2">
        <div className="font-mono text-sm tracking-tighter animate-pulse uppercase">Initializing Dashboard Data...</div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Syncing with secure vault</p>
      </div>
      <div className="flex gap-4 pt-4">
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-secondary rounded-xl text-[10px] uppercase font-black tracking-widest hover:bg-primary hover:text-white transition-all cursor-pointer">Force Refresh</button>
        <button onClick={logout} className="px-6 py-2 text-[10px] text-muted-foreground uppercase font-black tracking-widest underline cursor-pointer">Logout</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
      <div className="p-8 md:p-24 max-w-7xl mx-auto space-y-12">
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center bg-card p-8 rounded-[40px] border border-border">
            <div>
              <h1 className="text-4xl font-black tracking-tighter uppercase">Command Center</h1>
              <p className="text-muted-foreground text-xs uppercase tracking-widest font-bold opacity-50">Manage your portfolio state</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setShowLogs(!showLogs)} className="px-6 py-3 bg-secondary rounded-2xl text-[10px] font-black tracking-widest uppercase hover:bg-primary hover:text-white transition-all cursor-pointer">
                {showLogs ? 'Hide Engine Logs' : 'Engine Logs'}
              </button>
              <Link to="/" className="px-6 py-3 bg-secondary rounded-2xl flex items-center gap-2 hover:bg-border transition-colors text-[10px] uppercase font-black tracking-widest">
                <Home size={18} /> View Site
              </Link>
              <button onClick={logout} className="px-6 py-3 bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all text-[10px] uppercase font-black tracking-widest cursor-pointer">
                Logout
              </button>
            </div>
          </div>

          {showLogs && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-8 bg-black text-green-500 font-mono text-[10px] rounded-[32px] border border-white/10 overflow-hidden shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6 border-b border-green-500/20 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="uppercase tracking-[0.3em] font-black">System Relay Terminal</span>
                </div>
                <button onClick={refreshLogs} className="px-4 py-1 border border-green-500/30 hover:bg-green-500 hover:text-black transition-all rounded-full uppercase text-[9px] font-black cursor-pointer">REBOOT_SYNC</button>
              </div>
              <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                {systemLogs.length > 0 ? (
                  [...systemLogs].reverse().map((l, i) => (
                    <div key={i} className="flex gap-4 opacity-80 hover:opacity-100 transition-opacity">
                      <span className="opacity-30">[{systemLogs.length - 1 - i}]</span>
                      <span className="flex-1">{l}</span>
                    </div>
                  ))
                ) : (
                  <div className="opacity-30 italic">No relay activity detected in current session.</div>
                )}
              </div>
            </motion.div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* About Manager */}
          <section className="bg-card p-10 rounded-[40px] border border-border space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-3"><User className="text-blue-500" /> About Section</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground ml-2">Bio Text</label>
                <textarea 
                  value={data.about.bio}
                  onChange={(e) => setData({ ...data, about: { ...data.about, bio: e.target.value } })}
                  className="w-full bg-secondary rounded-3xl p-6 h-48 outline-none border border-transparent focus:border-blue-500/30"
                ></textarea>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground ml-2">Profile Image</label>
                <div className="flex gap-4 items-center">
                  <img src={data.about.imageUrl} alt="Profile" className="w-16 h-16 rounded-2xl object-cover border border-border" />
                  <label className="flex-1 flex items-center justify-center gap-2 p-4 bg-secondary rounded-2xl border-2 border-dashed border-border hover:border-blue-500 cursor-pointer transition-all">
                    <Upload size={18} />
                    <span className="text-sm font-medium">{uploading ? 'Uploading...' : 'Upload New Image'}</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleProfileImageChange} disabled={uploading} />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground ml-2">Curriculum Vitae (CV)</label>
                <div className="flex gap-4 items-center">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border border-border ${data.about.cvUrl ? 'bg-green-500/10 text-green-500' : 'bg-secondary text-muted-foreground opacity-50'}`}>
                    <Briefcase size={24} />
                  </div>
                  <label className="flex-1 flex items-center justify-center gap-2 p-4 bg-secondary rounded-2xl border-2 border-dashed border-border hover:border-blue-500 cursor-pointer transition-all">
                    <Upload size={18} />
                    <span className="text-sm font-medium">{uploading ? 'Uploading...' : data.about.cvUrl ? 'Replace CV' : 'Upload CV'}</span>
                    <input type="file" className="hidden" onChange={handleCVUpload} disabled={uploading} />
                  </label>
                </div>
                {data.about.cvUrl && (
                  <div className="flex justify-between items-center px-4 py-2 bg-secondary/50 rounded-xl border border-border">
                    <span className="text-[10px] font-mono truncate max-w-[200px]">{data.about.cvUrl}</span>
                    <button onClick={() => setData({...data, about: {...data.about, cvUrl: ''}})} className="text-red-500 hover:text-red-600 font-bold text-[10px] uppercase cursor-pointer text-xs">Remove</button>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground ml-2">Skills Badges</label>
                <div className="flex flex-wrap gap-2 mb-2 p-4 bg-secondary rounded-2xl min-h-[60px]">
                  {data.about.badges?.map((b: string) => (
                    <span key={b} className="px-3 py-1 bg-white text-black text-xs font-bold rounded-lg flex items-center gap-2 hover:bg-red-500 hover:text-white cursor-pointer" onClick={() => removeBadge(b)}>
                      {b} <X size={12} />
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input 
                    value={badgeInput}
                    onChange={e => setBadgeInput(e.target.value)}
                    placeholder="New Skill..."
                    className="flex-1 bg-secondary rounded-2xl px-6 py-4 outline-none border border-transparent focus:border-blue-500/30"
                  />
                  <button onClick={addBadge} className="px-6 py-4 bg-blue-500 text-white rounded-2xl cursor-pointer">Add</button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-muted-foreground ml-2">Social Links</label>
                {data.about.socialLinks?.map((link: any, idx: number) => (
                  <div key={idx} className="flex gap-2">
                    <input 
                      value={link.platform}
                      onChange={e => {
                        const links = [...data.about.socialLinks];
                        links[idx].platform = e.target.value;
                        setData({ ...data, about: { ...data.about, socialLinks: links } });
                      }}
                      className="w-24 bg-secondary rounded-xl px-4 py-3 outline-none"
                      placeholder="Platform"
                    />
                    <input 
                      value={link.url}
                      onChange={e => {
                        const links = [...data.about.socialLinks];
                        links[idx].url = e.target.value;
                        setData({ ...data, about: { ...data.about, socialLinks: links } });
                      }}
                      className="flex-1 bg-secondary rounded-xl px-4 py-3 outline-none"
                      placeholder="URL"
                    />
                  </div>
                ))}
              </div>

              <button 
                onClick={updateAbout} 
                disabled={loading}
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Saving Changes...' : 'Update About Me'}
              </button>
            </div>
          </section>

          {/* Skills Manager */}
          <section className="bg-card p-10 rounded-[40px] border border-border space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-3"><Zap className="text-yellow-500" /> Skills Timeline</h2>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {data.skills.map((s: any) => (
                <div key={s.id} className="p-4 bg-secondary rounded-2xl flex justify-between items-center group">
                  <div>
                    <p className="font-bold">{s.title} ({s.year})</p>
                    <p className="text-xs text-muted-foreground truncate max-w-xs">{s.desc}</p>
                  </div>
                  <button onClick={() => deleteSkill(s.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl cursor-pointer"><X size={18} /></button>
                </div>
              ))}
            </div>
            <div className="p-6 bg-secondary/50 rounded-3xl border border-dashed border-border space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Year" value={newSkill.year} onChange={e => setNewSkill({...newSkill, year: e.target.value})} className="bg-background/20 p-3 rounded-xl border" />
                <input placeholder="Title" value={newSkill.title} onChange={e => setNewSkill({...newSkill, title: e.target.value})} className="bg-background/20 p-3 rounded-xl border" />
              </div>
              <input placeholder="Short Description" value={newSkill.desc} onChange={e => setNewSkill({...newSkill, desc: e.target.value})} className="w-full bg-background/20 p-3 rounded-xl border" />
              <button onClick={addSkill} className="w-full py-3 bg-white text-black rounded-xl font-bold cursor-pointer">Add Milestone</button>
            </div>
          </section>

          {/* Projects Manager */}
          <section className="bg-card p-10 rounded-[40px] border border-border space-y-6 lg:col-span-2">
            <h2 className="text-2xl font-bold flex items-center gap-3"><Briefcase className="text-purple-500" /> Projects Bento</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.projects.map((p: any) => (
                <div key={p.id} className="relative aspect-video rounded-3xl overflow-hidden group border border-border">
                  <img src={p.img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button onClick={() => deleteProject(p.id)} className="p-3 bg-red-500 text-white rounded-2xl cursor-pointer"><X /></button>
                  </div>
                  <div className="absolute bottom-4 left-4 font-bold text-white drop-shadow-md">{p.title}</div>
                </div>
              ))}
              <div className="p-6 bg-secondary/30 rounded-3xl border border-dashed border-border flex flex-col gap-3 justify-center min-h-[200px]">
                <input placeholder="Project Title" value={newProj.title} onChange={e => setNewProj({...newProj, title: e.target.value})} className="bg-background px-4 py-2 rounded-xl border " />
                <input placeholder="GitHub URL" value={newProj.githubUrl} onChange={e => setNewProj({...newProj, githubUrl: e.target.value})} className="bg-background px-4 py-2 rounded-xl border" />
                <label className="flex items-center justify-center gap-2 p-3 bg-background rounded-xl border-2 border-dashed border-border hover:border-blue-500 cursor-pointer transition-all">
                  <Upload size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest">{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleProjectImageChange} disabled={uploading} />
                </label>
                {newProj.img && <img src={newProj.img} alt="Preview" className="h-20 w-full object-cover rounded-xl" />}
                <select value={newProj.span} onChange={e => setNewProj({...newProj, span: e.target.value})} className="bg-background px-4 py-2 rounded-xl border">
                  <option value="md:col-span-1">Small (1x1)</option>
                  <option value="md:col-span-2">Wide (2x1)</option>
                </select>
                <button onClick={addProject} className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold cursor-pointer">Add Project Entry</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
