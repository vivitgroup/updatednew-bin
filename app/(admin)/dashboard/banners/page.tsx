'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Save, X, Eye, EyeOff, Palette } from 'lucide-react';

const BS = { deep:'#8B1A1A', vivid:'#D41E2F', pearl:'#F4EFE8' };

const BG_PRESETS = [
  { label:'أحمر', bg:'linear-gradient(135deg, #8B0000 0%, #E31837 100%)' },
  { label:'ذهبي', bg:'linear-gradient(135deg, #D4AF37 0%, #8B6914 100%)' },
  { label:'أزرق', bg:'linear-gradient(135deg, #2D6A9F 0%, #1a3d60 100%)' },
  { label:'بنفسجي', bg:'linear-gradient(135deg, #7B3F9E 0%, #4A1A6A 100%)' },
  { label:'أخضر', bg:'linear-gradient(135deg, #1B6B45 0%, #0A3A20 100%)' },
  { label:'وردي', bg:'linear-gradient(135deg, #C0758A 0%, #7A2040 100%)' },
];

interface Banner {
  id: string; title: string; sub: string; cta: string;
  href: string; bg: string; badge: string; active: boolean;
}

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/banners').then(r => r.json()).then(setBanners);
  }, []);

  const save = async (updated: Banner[]) => {
    setSaving(true);
    await fetch('/api/banners', { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(updated) });
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggle = (id: string) => {
    const next = banners.map(b => b.id === id ? {...b, active: !b.active} : b);
    setBanners(next); save(next);
  };

  const remove = (id: string) => {
    const next = banners.filter(b => b.id !== id);
    setBanners(next); save(next);
  };

  const saveEdit = () => {
    if (!editing) return;
    const next = banners.map(b => b.id === editing.id ? editing : b);
    setBanners(next); save(next); setEditing(null);
  };

  const addNew = () => {
    const nb: Banner = { id:`b${Date.now()}`, title:'بانر جديد', sub:'وصف البانر', cta:'اضغط هنا', href:'/products', bg:BG_PRESETS[0].bg, badge:'🆕 جديد', active:true };
    const next = [...banners, nb];
    setBanners(next); save(next); setEditing(nb);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto" dir="rtl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black" style={{color:BS.deep}}>🖼️ إدارة البانرات</h1>
          <p className="text-sm text-gray-400 mt-1">إضافة وتعديل وترتيب البانرات التسويقية</p>
        </div>
        <div className="flex gap-3">
          {saved && <span className="text-green-600 text-sm font-bold animate-float-up">✅ تم الحفظ!</span>}
          <button onClick={addNew}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-bold text-sm transition-all hover:opacity-90"
            style={{background:`linear-gradient(135deg, ${BS.deep}, ${BS.vivid})`}}>
            <Plus className="w-4 h-4" /> بانر جديد
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="mb-8 rounded-2xl overflow-hidden border" style={{borderColor:'rgba(139,26,26,0.15)'}}>
        <div className="bg-white px-4 py-3 border-b flex items-center gap-2" style={{borderColor:'rgba(139,26,26,0.1)'}}>
          <Eye className="w-4 h-4" style={{color:BS.vivid}} />
          <span className="text-sm font-bold" style={{color:BS.deep}}>معاينة البانرات</span>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4" style={{background:'#f8f3ee'}}>
          {banners.filter(b => b.active).map(b => (
            <div key={b.id} className="relative overflow-hidden rounded-xl p-4"
                 style={{background:b.bg, opacity: b.active ? 1 : 0.4}}>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/20 text-white mb-2 block w-fit">{b.badge}</span>
              <p className="text-white font-black text-base leading-snug mb-1">{b.title}</p>
              <p className="text-white/70 text-xs mb-3">{b.sub}</p>
              <span className="inline-block bg-white/15 text-white text-xs font-bold px-3 py-1.5 rounded-lg">{b.cta} ←</span>
            </div>
          ))}
        </div>
      </div>

      {/* Banners list */}
      <div className="space-y-4">
        {banners.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl border p-5 flex items-start gap-4"
               style={{borderColor:'rgba(139,26,26,0.12)', opacity: b.active ? 1 : 0.6}}>
            <div className="w-24 h-16 rounded-xl flex-shrink-0 overflow-hidden">
              <div className="w-full h-full" style={{background:b.bg}} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-black text-base" style={{color:BS.deep}}>{b.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{b.sub}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">{b.badge}</span>
                    <span className="text-xs text-blue-500">{b.href}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => toggle(b.id)}
                    className="p-2 rounded-lg transition-all hover:bg-gray-100"
                    title={b.active ? 'إخفاء' : 'إظهار'}>
                    {b.active
                      ? <Eye className="w-4 h-4 text-green-600" />
                      : <EyeOff className="w-4 h-4 text-gray-400" />}
                  </button>
                  <button onClick={() => setEditing({...b})}
                    className="p-2 rounded-lg transition-all hover:bg-blue-50">
                    <Edit3 className="w-4 h-4 text-blue-500" />
                  </button>
                  <button onClick={() => remove(b.id)}
                    className="p-2 rounded-lg transition-all hover:bg-red-50">
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
             style={{background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)'}}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-black text-lg" style={{color:BS.deep}}>✏️ تعديل البانر</h2>
              <button onClick={() => setEditing(null)} className="p-2 rounded-xl hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              {[
                {label:'العنوان الرئيسي', key:'title'},
                {label:'النص الفرعي', key:'sub'},
                {label:'نص الزر', key:'cta'},
                {label:'رابط الصفحة', key:'href'},
                {label:'نص الشارة (Badge)', key:'badge'},
              ].map(({label, key}) => (
                <div key={key}>
                  <label className="text-sm font-semibold text-gray-600 mb-1.5 block">{label}</label>
                  <input
                    value={(editing as any)[key]}
                    onChange={(e) => setEditing({...editing, [key]: e.target.value})}
                    className="w-full px-3 py-2.5 border rounded-xl text-sm outline-none transition-all"
                    style={{borderColor:'#e5e7eb', fontFamily:'inherit'}}
                    onFocus={e => e.target.style.borderColor = BS.vivid}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
              ))}

              <div>
                <label className="text-sm font-semibold text-gray-600 mb-2 block flex items-center gap-1.5">
                  <Palette className="w-4 h-4" /> لون البانر
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {BG_PRESETS.map((p) => (
                    <button key={p.label} onClick={() => setEditing({...editing, bg:p.bg})}
                      className="h-12 rounded-xl transition-all hover:scale-105 relative overflow-hidden"
                      style={{background:p.bg, outline: editing.bg === p.bg ? `3px solid ${BS.vivid}` : 'none', outlineOffset:'2px'}}>
                      <span className="text-white text-xs font-bold">{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="mt-5 rounded-xl overflow-hidden">
              <p className="text-xs text-gray-400 mb-2">معاينة:</p>
              <div className="p-4 rounded-xl" style={{background:editing.bg}}>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/20 text-white mb-2 block w-fit">{editing.badge}</span>
                <p className="text-white font-black">{editing.title}</p>
                <p className="text-white/70 text-xs mt-1">{editing.sub}</p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={saveEdit}
                className="flex-1 py-3 rounded-xl text-white font-bold flex items-center justify-center gap-2"
                style={{background:`linear-gradient(135deg, ${BS.deep}, ${BS.vivid})`}}>
                <Save className="w-4 h-4" /> حفظ التغييرات
              </button>
              <button onClick={() => setEditing(null)}
                className="px-4 py-3 rounded-xl border font-bold text-gray-500 hover:bg-gray-50"
                style={{borderColor:'#e5e7eb'}}>
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
