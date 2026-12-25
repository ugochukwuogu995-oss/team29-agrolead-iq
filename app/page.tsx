'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
type Lead = any
export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [email, setEmail] = useState('judge@test.com')
  const [password, setPassword] = useState('Judge123!')
  const [leads, setLeads] = useState<Lead[]>([])
  const [region, setRegion] = useState('All')
  const [grade, setGrade] = useState('All')
  const [search, setSearch] = useState('')
  const [msg, setMsg] = useState('')
  async function load() {
    const { data: { user } } = await supabase.auth.getUser(); setUser(user); if (!user) return
    const { data, error } = await supabase.from('leads').select('*').eq('is_existing_customer', false).order('score', { ascending: false }).limit(520)
    if (error) setMsg(error.message); setLeads(data || [])
  }
  useEffect(() => { load() }, [])
  async function signUp() { const { error } = await supabase.auth.signUp({ email, password }); setMsg(error ? error.message : 'Account created, now login'); load() }
  async function login() { const { error } = await supabase.auth.signInWithPassword({ email, password }); setMsg(error ? error.message : 'Logged in'); load() }
  async function logout() { await supabase.auth.signOut(); setUser(null); setLeads([]) }
  async function setStatus(lead: Lead, status: string) { await supabase.from('leads').update({ status }).eq('id', lead.id); setLeads(leads.map(l => l.id === lead.id ? { ...l, status } : l)) }
  const filtered = leads.filter(l => (region === 'All' || l.region === region) && (grade === 'All' || l.grade === grade) && (l.business_name + l.business_type + l.state).toLowerCase().includes(search.toLowerCase()))
  function exportCsv() {
    const rows = [['Business','Type','Region','State','Phone','Score','Grade','Status'], ...filtered.map(l => [l.business_name,l.business_type,l.region,l.state,l.phone,l.score,l.grade,l.status])]
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\n')], {type:'text/csv'})); a.download='agrolead-iq-leads.csv'; a.click()
  }
  if (!user) return (<main className="max-w-md mx-auto p-8"><h1 className="text-3xl font-bold text-teal-700">AgroLead IQ</h1><p className="my-3">Intelligent lead generation & scoring for agricultural B2B sales.</p><input className="border w-full p-3 my-2 rounded" value={email} onChange={e=>setEmail(e.target.value)} /><input className="border w-full p-3 my-2 rounded" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><div className="flex gap-2 my-3"><button onClick={login} className="bg-teal-700 text-white px-5 py-3 rounded">Login</button><button onClick={signUp} className="border px-5 py-3 rounded">Sign up</button></div><p className="text-red-600">{msg}</p></main>)
  return (<main className="max-w-6xl mx-auto p-6"><div className="flex justify-between"><div><h1 className="text-3xl font-bold text-teal-700">AgroLead IQ</h1><p>Ranked agricultural B2B leads for Amo sales teams</p></div><button onClick={logout} className="border px-4 py-2 rounded h-fit">Logout</button></div>
  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-5"><div className="border p-4 rounded"><b>{leads.length}</b><br/>Total leads</div><div className="border p-4 rounded"><b>{leads.filter(l=>l.grade==='A').length}</b><br/>A-grade</div><div className="border p-4 rounded"><b>{filtered.length}</b><br/>Showing</div><div className="border p-4 rounded"><b>4</b><br/>Regions</div></div>
  <div className="flex gap-2 flex-wrap my-4"><input className="border p-3 rounded flex-1" placeholder="Search" value={search} onChange={e=>setSearch(e.target.value)} /><select className="border p-3 rounded" value={region} onChange={e=>setRegion(e.target.value)}><option>All</option><option>South-West</option><option>North-West</option><option>North-Central</option><option>South-East</option></select><select className="border p-3 rounded" value={grade} onChange={e=>setGrade(e.target.value)}><option>All</option><option>A</option><option>B</option><option>C</option></select><button onClick={exportCsv} className="bg-teal-700 text-white px-4 rounded">Export CSV</button></div>
  <p className="text-red-600">{msg}</p><div className="space-y-3">{filtered.slice(0,100).map(l=>(<div key={l.id} className="border p-4 rounded flex justify-between gap-4"><div><b>{l.business_name}</b> <span className="bg-teal-100 px-2 py-1 rounded">{l.grade} · {l.score}</span><br/>{l.business_type} · {l.city}, {l.state} · {l.region}<br/>{l.phone} · {l.size_estimate}<br/><small>{l.score_reasons}</small></div><select className="border p-2 rounded h-fit" value={l.status} onChange={e=>setStatus(l,e.target.value)}><option>New</option><option>Contacted</option><option>Meeting</option><option>Converted</option><option>Not Interested</option><option>Bad Data</option></select></div>))}</div></main>)
}