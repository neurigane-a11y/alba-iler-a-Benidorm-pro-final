
import React, { useState, useMemo } from 'react';
import { 
  Hammer, 
  Calculator as CalcIcon, 
  Settings as SettingsIcon, 
  TrendingUp, 
  MapPin, 
  Truck, 
  FileText,
  Trash2,
  Plus,
  Sparkles,
  ChevronRight,
  Info,
  BookOpen,
  Users,
  Clock,
  Euro
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { DEFAULT_RATES, CATEGORY_LABELS, CATEGORY_UNITS, CONVENIO_2026 } from './constants';
import { Rates, QuoteItem, CalculationResult } from './types';
import { estimateWithAI } from './services/geminiService';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

const App: React.FC = () => {
  const [rates, setRates] = useState<Rates>(DEFAULT_RATES);
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [view, setView] = useState<'calc' | 'settings' | 'ai' | 'convenio'>('calc');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);

  const addItem = (category: keyof Rates) => {
    const newItem: QuoteItem = {
      id: Math.random().toString(36).substr(2, 9),
      category,
      label: CATEGORY_LABELS[category],
      quantity: 1,
      unit: CATEGORY_UNITS[category],
      pricePerUnit: rates[category]
    };
    setItems(prev => [...prev, newItem]);
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, qty: number) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, quantity: Math.max(0, qty) } : item));
  };

  const result = useMemo<CalculationResult>(() => {
    const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.pricePerUnit), 0);
    const tax = subtotal * 0.21;
    return {
      items,
      subtotal,
      tax,
      total: subtotal + tax
    };
  }, [items]);

  const chartData = useMemo(() => {
    const data = items.reduce((acc: any[], item) => {
      const existing = acc.find(i => i.name === item.label);
      const value = item.quantity * item.pricePerUnit;
      if (existing) {
        existing.value += value;
      } else {
        acc.push({ name: item.label, value });
      }
      return acc;
    }, []);
    return data;
  }, [items]);

  const handleAISubmit = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    setAiRecommendation(null);
    try {
      const data = await estimateWithAI(aiPrompt, rates);
      const newItems: QuoteItem[] = data.items.map((i: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        category: i.category as keyof Rates,
        label: CATEGORY_LABELS[i.category as keyof Rates] || i.description,
        quantity: i.quantity,
        unit: CATEGORY_UNITS[i.category as keyof Rates] || 'u',
        pricePerUnit: rates[i.category as keyof Rates] || 0
      }));
      setItems(newItems);
      setAiRecommendation(data.recommendation);
      setView('calc');
    } catch (error) {
      console.error(error);
      alert("Error al generar el presupuesto con IA. Inténtalo de nuevo.");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Hammer size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">Albañilería <span className="text-blue-600">Benidorm</span></h1>
              <div className="flex items-center text-xs text-slate-500 font-medium">
                <MapPin size={12} className="mr-1" /> Alicante 2026
              </div>
            </div>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl overflow-x-auto max-w-full">
            <button onClick={() => setView('calc')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${view === 'calc' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>
              <CalcIcon size={16} className="inline mr-2" />Calculadora
            </button>
            <button onClick={() => setView('convenio')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${view === 'convenio' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>
              <BookOpen size={16} className="inline mr-2" />Convenio 2026
            </button>
            <button onClick={() => setView('ai')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${view === 'ai' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>
              <Sparkles size={16} className="inline mr-2" />IA Pro
            </button>
            <button onClick={() => setView('settings')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${view === 'settings' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}>
              <SettingsIcon size={16} className="inline mr-2" />Ajustes
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 pb-32">
        {view === 'calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
            <div className="lg:col-span-2 space-y-6">
              <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                  <Plus size={20} className="text-blue-600" /> Añadir Partidas (Alicante 2026)
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(rates) as Array<keyof Rates>).map(key => (
                    <button
                      key={key}
                      onClick={() => addItem(key)}
                      className="flex flex-col items-center justify-center p-3 border border-slate-100 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all text-slate-700 text-center bg-slate-50/50"
                    >
                      <div className="text-[10px] uppercase tracking-wider font-bold mb-1 text-slate-400 leading-tight">{CATEGORY_LABELS[key]}</div>
                      <div className="text-blue-600 text-sm font-black">{rates[key]}€/{CATEGORY_UNITS[key]}</div>
                    </button>
                  ))}
                </div>
              </section>

              <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <FileText size={20} className="text-blue-600" /> Presupuesto Actual
                  </h2>
                  {items.length > 0 && (
                    <button onClick={() => setItems([])} className="text-xs text-red-500 font-bold uppercase tracking-tighter hover:bg-red-50 px-3 py-1 rounded-lg transition-colors flex items-center gap-1">
                      <Trash2 size={14} /> Borrar Todo
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="text-center py-20 text-slate-300">
                    <CalcIcon size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-medium">El presupuesto está vacío</p>
                    <p className="text-sm">Selecciona categorías arriba para empezar</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {items.map(item => (
                      <div key={item.id} className="flex flex-wrap items-center gap-4 p-4 bg-slate-50/80 rounded-2xl border border-slate-100 group transition-all hover:shadow-md hover:bg-white">
                        <div className="flex-1 min-w-[150px]">
                          <h4 className="font-black text-slate-800 tracking-tight">{item.label}</h4>
                          <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">{item.pricePerUnit} €/{item.unit}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <input 
                            type="number" 
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, parseFloat(e.target.value))}
                            className="w-24 px-3 py-2 bg-white border border-slate-200 rounded-xl font-black text-center focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                            min="0"
                            step="0.5"
                          />
                          <span className="text-xs font-black text-slate-400 uppercase">{item.unit}</span>
                        </div>
                        <div className="w-28 text-right font-black text-slate-900 text-xl tracking-tighter">
                          {(item.quantity * item.pricePerUnit).toFixed(2)}€
                        </div>
                        <button onClick={() => removeItem(item.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div className="space-y-6">
              <section className="bg-slate-900 text-white rounded-3xl p-8 shadow-2xl sticky top-24 border border-slate-800">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-8 text-slate-500 flex items-center gap-2">
                  <TrendingUp size={16} /> Resumen de Obra
                </h3>
                
                <div className="space-y-4 mb-10">
                  <div className="flex justify-between text-slate-400 font-bold text-sm">
                    <span>Base Imponible:</span>
                    <span className="text-white">{result.subtotal.toFixed(2)}€</span>
                  </div>
                  <div className="flex justify-between text-slate-400 font-bold text-sm">
                    <span>IVA (21%):</span>
                    <span className="text-white">{result.tax.toFixed(2)}€</span>
                  </div>
                  <div className="pt-6 border-t border-slate-800">
                    <p className="text-slate-500 text-[10px] font-black uppercase mb-1 tracking-widest">Total Presupuestado</p>
                    <div className="flex justify-between items-baseline">
                      <span className="text-5xl font-black tracking-tighter text-blue-400">{result.total.toFixed(2)}€</span>
                    </div>
                  </div>
                </div>

                {chartData.length > 0 && (
                  <div className="h-40 w-full mb-8 opacity-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={chartData} cx="50%" cy="50%" innerRadius={40} outerRadius={55} paddingAngle={8} dataKey="value">
                          {chartData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}

                <div className="space-y-3">
                  <button onClick={() => window.print()} className="w-full bg-slate-800 text-white py-4 rounded-2xl font-black text-sm hover:bg-slate-700 transition-all flex items-center justify-center gap-2 border border-slate-700">
                    <FileText size={18} /> EXPORTAR PDF
                  </button>
                  <button disabled={items.length === 0} className="w-full bg-blue-500 text-white py-5 rounded-2xl font-black text-sm shadow-xl shadow-blue-500/20 hover:bg-blue-400 transition-all disabled:opacity-20 flex items-center justify-center gap-2 uppercase tracking-widest">
                    Formalizar Presupuesto
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {view === 'convenio' && (
          <div className="max-w-5xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Convenio Summary Header */}
            <section className="bg-white rounded-3xl p-10 shadow-sm border border-slate-200">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
                <div className="flex items-center gap-5">
                  <div className="bg-emerald-600 p-4 rounded-2xl text-white shadow-lg shadow-emerald-200">
                    <BookOpen size={36} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Tablas Salariales 2026</h2>
                    <p className="text-slate-500 font-bold flex items-center gap-2 uppercase text-xs tracking-widest">
                      <MapPin size={14} className="text-emerald-500" /> Alicante · Convenio Construcción
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Jornada</p>
                    <p className="text-sm font-black text-slate-700">{CONVENIO_2026.jornadaAnual}</p>
                  </div>
                  <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Vacaciones</p>
                    <p className="text-sm font-black text-slate-700">{CONVENIO_2026.vacaciones}</p>
                  </div>
                </div>
              </div>

              {/* Main Salary Table */}
              <div className="mb-12">
                <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2 uppercase tracking-wider">
                  <Euro size={20} className="text-emerald-600" /> Salarios Mensuales y Anuales
                </h3>
                <div className="overflow-x-auto rounded-3xl border border-slate-100 shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase">Categoría</th>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase">Bruto Anual</th>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase">Bruto Mensual (12)</th>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase bg-emerald-50 text-emerald-600">Neto Estimado (12)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {CONVENIO_2026.salarios.map((s, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-5 font-black text-slate-800">{s.cat}</td>
                          <td className="px-6 py-5 font-bold text-slate-600">{s.anual.toLocaleString()} €</td>
                          <td className="px-6 py-5 font-bold text-slate-600">{s.mensualBruto.toLocaleString()} €</td>
                          <td className="px-6 py-5 font-black text-emerald-600 bg-emerald-50/30">{s.mensualNeto.toLocaleString()} €</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Hourly Rates Table */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div>
                  <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2 uppercase tracking-wider">
                    <Clock size={20} className="text-emerald-600" /> Valor de las Horas (Bruto)
                  </h3>
                  <div className="bg-slate-50 rounded-3xl overflow-hidden border border-slate-100">
                    <table className="w-full text-left">
                      <thead className="bg-slate-100/50 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase">Categoría</th>
                          <th className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase">Ordinaria</th>
                          <th className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase">Extra</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {CONVENIO_2026.salarios.map((s, idx) => (
                          <tr key={idx}>
                            <td className="px-6 py-4 text-sm font-bold text-slate-700">{s.cat}</td>
                            <td className="px-6 py-4 text-sm font-black text-emerald-600">{s.horaOrd.toFixed(2)} €</td>
                            <td className="px-6 py-4 text-sm font-black text-orange-500">{s.horaExtra.toFixed(2)} €</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2 uppercase tracking-wider">
                    <Info size={20} className="text-emerald-600" /> Notas de Aplicación
                  </h3>
                  <div className="space-y-3">
                    {CONVENIO_2026.notas.map((nota, idx) => (
                      <div key={idx} className="flex gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm font-medium text-slate-600 leading-relaxed">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                        {nota}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-5 bg-blue-50 border border-blue-100 rounded-2xl">
                    <p className="text-xs font-bold text-blue-800 leading-relaxed">
                      🏗️ <span className="uppercase">Importante:</span> Debido al alto coste de vida y la demanda turística en Benidorm, muchas empresas ofrecen "mejoras voluntarias" por encima de estas tablas.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {view === 'settings' && (
          <div className="max-w-4xl mx-auto bg-white rounded-3xl p-10 shadow-sm border border-slate-200">
            <h2 className="text-2xl font-black mb-10 flex items-center gap-3 text-slate-800 uppercase tracking-tight">
              <SettingsIcon size={28} className="text-blue-600" /> Configuración de Tarifas
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-8">
                <h3 className="font-black text-slate-400 text-[10px] uppercase tracking-[0.3em] flex items-center gap-2">
                  <Users size={16} className="text-blue-500" /> Personal de Obra
                </h3>
                {(['oficial1Hour', 'oficial2Hour', 'peonEspecialistaHour', 'peonOrdinarioHour'] as const).map(key => (
                  <div key={key}>
                    <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">{CATEGORY_LABELS[key]}</label>
                    <div className="relative group">
                      <input type="number" value={rates[key]} onChange={(e) => setRates(prev => ({ ...prev, [key]: parseFloat(e.target.value) }))} className="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none font-black text-lg transition-all group-hover:bg-white group-hover:border-blue-200" />
                      <span className="absolute right-6 top-5 text-slate-300 font-bold uppercase text-xs">€/h</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-8">
                <h3 className="font-black text-slate-400 text-[10px] uppercase tracking-[0.3em] flex items-center gap-2">
                  <Hammer size={16} className="text-blue-500" /> Partidas por M2
                </h3>
                {(['sueloM2', 'tabiqueM2', 'yesoM2', 'chapadoM2'] as const).map(key => (
                  <div key={key}>
                    <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">{CATEGORY_LABELS[key]}</label>
                    <div className="relative group">
                      <input type="number" value={rates[key]} onChange={(e) => setRates(prev => ({ ...prev, [key]: parseFloat(e.target.value) }))} className="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none font-black text-lg transition-all group-hover:bg-white group-hover:border-blue-200" />
                      <span className="absolute right-6 top-5 text-slate-300 font-bold uppercase text-xs">€/m²</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-16 pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
              <button onClick={() => setRates(DEFAULT_RATES)} className="text-xs font-black text-slate-400 hover:text-slate-800 uppercase tracking-widest transition-colors">Restablecer valores de referencia</button>
              <button onClick={() => setView('calc')} className="w-full md:w-auto px-12 py-5 bg-slate-900 text-white rounded-2xl font-black shadow-2xl hover:bg-slate-800 transition-all uppercase tracking-[0.2em] text-sm">Guardar Cambios</button>
            </div>
          </div>
        )}

        {view === 'ai' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in zoom-in-95 duration-300">
            <section className="bg-gradient-to-br from-indigo-700 via-blue-800 to-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden border border-white/10">
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20">
                    <Sparkles size={40} className="text-indigo-300" />
                  </div>
                  <h2 className="text-4xl font-black uppercase tracking-tighter">AI Project Manager</h2>
                </div>
                <p className="text-indigo-100 mb-10 max-w-xl text-lg font-medium leading-relaxed opacity-80">Describe tu reforma en Benidorm y nuestra IA desglosará las categorías profesionales necesarias (Oficial 1ª, Peón Especialista, etc.) según el convenio 2026.</p>
                <textarea 
                  value={aiPrompt} 
                  onChange={(e) => setAiPrompt(e.target.value)} 
                  placeholder="Ej: Reformar apartamento en primera línea de Benidorm, 60m2 de suelo nuevo, tabicar salón y alicatar baño principal..." 
                  className="w-full h-48 p-8 bg-white/5 border border-white/10 rounded-[2rem] text-white placeholder:text-white/20 focus:ring-4 focus:ring-white/20 outline-none mb-6 text-lg font-medium transition-all" 
                />
                <button 
                  onClick={handleAISubmit} 
                  disabled={isAiLoading || !aiPrompt.trim()} 
                  className="w-full py-6 bg-white text-indigo-900 rounded-[1.5rem] font-black flex items-center justify-center gap-3 hover:bg-indigo-50 transition-all disabled:opacity-30 shadow-2xl shadow-indigo-900/50 uppercase tracking-widest text-sm"
                >
                  {isAiLoading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-4 border-indigo-900 border-t-transparent rounded-full animate-spin" />
                      Analizando Proyecto...
                    </div>
                  ) : 'Generar Presupuesto Inteligente'}
                </button>
              </div>
              
              {/* Decorative gradients */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] -mr-48 -mt-48" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px] -ml-32 -mb-32" />
            </section>
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="hidden sm:block">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Costo Estimado de Obra</p>
            <p className="text-3xl font-black text-slate-900 tracking-tighter">{result.total.toFixed(2)}€ <span className="text-blue-500 text-sm font-bold ml-1 uppercase">IVA Incl.</span></p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
             <button onClick={() => window.print()} className="flex-1 sm:flex-none px-8 py-4 border border-slate-200 rounded-2xl font-black text-slate-600 hover:bg-slate-50 transition-all text-xs uppercase tracking-widest">
               Exportar
             </button>
             <button className="flex-1 sm:flex-none px-12 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all text-xs uppercase tracking-widest">
               Validar Presupuesto
             </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
