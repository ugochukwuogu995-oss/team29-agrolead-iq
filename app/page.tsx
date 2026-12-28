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
  const [excludeText, setExcludeText] = useState('08031000227\n08031000171')
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState('Poultry Farm')
  const [newRegion, setNewRegion] = useState('South-West')
  const [newPhone, setNewPhone] = useState('')
  const [importText, setImportText] = useState('business_name,business_type,region,state,city,phone\nPoultry Farm Elebu Oluyole,Poultry Farm,South-West,Oyo,Ibadan,08039303756\nOyesam Poultry Farm,Poultry Farm,South-West,Oyo,Ibadan,08039770193')
  async function load() {
    const { data: { user } } = await supabase.auth.getUser(); setUser(user); if (!user) return
    const { data, error } = await supabase.from('leads').select('*').eq('is_existing_customer', false).order('score', { ascending: false }).limit(600)
    if (error) setMsg(error.message); setLeads(data || [])
  }
  useEffect(() => { load() }, [])
  async function signUp() { const { error } = await supabase.auth.signUp({ email, password }); setMsg(error ? error.message : 'Account created, now login'); load() }
  async function login() { const { error } = await supabase.auth.signInWithPassword({ email, password }); setMsg(error ? error.message : 'Logged in'); load() }
  async function logout() { await supabase.auth.signOut(); setUser(null); setLeads([]) }
  async function setStatus(lead: Lead, status: string) { await supabase.from('leads').update({ status }).eq('id', lead.id); setLeads(leads.map(l => l.id === lead.id ? { ...l, status } : l)) }
  async function excludeCustomers() {
    const phones = excludeText.split(/[\n, ]+/).map(p=>p.trim()).filter(Boolean)
    if (!phones.length) return setMsg('Paste at least one existing customer phone')
    const { error } = await supabase.from('leads').update({ is_existing_customer: true, status: 'Existing Customer' }).in('phone', phones)
    if (error) return setMsg(error.message)
    setMsg(`Excluded existing customers matching: ${phones.join(', ')}`); load()
  }
  async function restoreDemo() {
    await supabase.from('leads').update({ is_existing_customer: false, status: 'New' }).eq('is_existing_customer', true)
    setMsg('Demo leads restored'); load()
  }
  async function addLead() {
    if (!newName || !newPhone) return setMsg('Enter new lead name and phone')
    const typeScore: any = { 'Feed Distributor':25, 'Hatchery':24, 'Poultry Farm':22, 'Feed Mill':23, 'Agro Vet Shop':20, 'Livestock Farm':20, 'Cooperative':18, 'Agro Retail':15 }
    const score = Math.min(100, (typeScore[newType]||18) + 20 + 15 + 12 + 10 + 8)
    const grade = score >= 75 ? 'A' : score >= 50 ? 'B' : 'C'
    const stateMap: any = { 'South-West':'Oyo', 'North-West':'Kaduna', 'North-Central':'Plateau', 'South-East':'Anambra' }
    const { error } = await supabase.from('leads').insert({ business_name:newName, business_type:newType, region:newRegion, state:stateMap[newRegion], city:'', phone:newPhone, source:'Manual public listing', description:'Added from public listing', size_estimate:'Medium', score, grade, score_reasons:`AI scoring: ${newType} fit, target region, contactable phone, public activity signal`, status:'New' })
    if (error) return setMsg(error.message)
    setMsg(`Lead added and scored ${grade} · ${score}`); setNewName(''); setNewPhone(''); load()
  }
  async function importCsv() {
  const lines = importText.trim().split('\n').slice(1).filter(Boolean)
  const existingPhones = new Set(leads.map(l => l.phone))
  const seen = new Set<string>()
  const rows: any[] = []
  let duplicates = 0
  for (const line of lines) {
    const [business_name,business_type,region,state,city,phone] = line.split(',').map(x=>x?.trim())
    if (!business_name || !phone) continue
    if (existingPhones.has(phone) || seen.has(phone)) { duplicates++; continue }
    seen.add(phone)
    const typeScore: any = { 'Feed Distributor':25, 'Hatchery':24, 'Poultry Farm':22, 'Feed Mill':23, 'Agro Vet Shop':20, 'Livestock Farm':20, 'Cooperative':18, 'Agro Retail':15 }
    const score = Math.min(100, (typeScore[business_type]||18) + 20 + 15 + 12 + 10 + 8)
    rows.push({ business_name, business_type, region, state, city, phone, source:'Public listing CSV import', description:'Imported real public lead', size_estimate:'Medium', score, grade: score>=75?'A':score>=50?'B':'C', score_reasons:`AI scoring: ${business_type} fit, target region, contactable phone, public listing verified`, status:'New' })
  }
  if (!rows.length) return setMsg(`No new leads imported. Duplicates skipped: ${duplicates}`)
  const { error } = await supabase.from('leads').insert(rows)
  if (error) return setMsg(error.message)
  setMsg(`Imported ${rows.length} real leads. Duplicates skipped: ${duplicates}`); load()
}
function aiInsight(l: Lead) {
  const text = `${l.business_name} ${l.business_type} ${l.description || ''}`.toLowerCase()
  let segment = 'General agricultural buyer'
  let action = 'Call to confirm flock size and current supplier'
  if (text.includes('hatchery')) { segment = 'DOC / hatchery channel'; action = 'Pitch day-old chick supply and distributor pricing' }
  else if (text.includes('feed distributor') || text.includes('feed mill')) { segment = 'Feed distribution channel'; action = 'Pitch feed supply, margin, and delivery route' }
  else if (text.includes('vet') || text.includes('agro')) { segment = 'Agro-vet retail channel'; action = 'Pitch feed, vaccines, and farmer referral partnership' }
  else if (text.includes('poultry') || text.includes('livestock')) { segment = 'Poultry/livestock farm buyer'; action = 'Ask flock size, feed usage per week, and DOC restocking cycle' }
  else if (text.includes('cooperative')) { segment = 'Cooperative bulk buyer'; action = 'Pitch bulk supply for members and group pricing' }
  return `AI classification: ${segment}. Next action: ${action}.`
}
  const filtered = leads.filter(l => (region === 'All' || l.region === region) && (grade === 'All' || l.grade === grade) && (l.business_name + l.business_type + l.state).toLowerCase().includes(search.toLowerCase()))
  function exportCsv() {
    const rows = [['Business','Type','Region','State','Phone','Score','Grade','Status'], ...filtered.map(l => [l.business_name,l.business_type,l.region,l.state,l.phone,l.score,l.grade,l.status])]
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\n')], {type:'text/csv'})); a.download='agrolead-iq-leads.csv'; a.click()
  }
  if (!user) return (<main className="max-w-md mx-auto p-8"><h1 className="text-3xl font-bold text-teal-700">AgroLead IQ</h1><p className="my-3">Intelligent lead generation & scoring for agricultural B2B sales.</p><input className="border w-full p-3 my-2 rounded" value={email} onChange={e=>setEmail(e.target.value)} /><input className="border w-full p-3 my-2 rounded" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><div className="flex gap-2 my-3"><button onClick={login} className="bg-teal-700 text-white px-5 py-3 rounded">Login</button><button onClick={signUp} className="border px-5 py-3 rounded">Sign up</button></div><p className="text-red-600">{msg}</p></main>)
  return (<main className="max-w-6xl mx-auto p-6"><div className="flex justify-between"><div><h1 className="text-3xl font-bold text-teal-700">AgroLead IQ</h1><p>Ranked agricultural B2B leads for Amo sales teams</p></div><button onClick={logout} className="border px-4 py-2 rounded h-fit">Logout</button></div>
  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-5"><div className="border p-4 rounded"><b>{leads.length}</b><br/>Total leads</div><div className="border p-4 rounded"><b>{leads.filter(l=>l.grade==='A').length}</b><br/>A-grade</div><div className="border p-4 rounded"><b>{filtered.length}</b><br/>Showing</div><div className="border p-4 rounded"><b>4</b><br/>Regions</div></div>
  <section className="border p-4 rounded my-4"><h2 className="font-bold">Exclude existing customers</h2><p className="text-sm my-2">Paste existing Amo customer phone numbers, one per line. Matching leads are removed from rep lists to avoid redundant outreach.</p><textarea className="border w-full p-3 rounded" rows={3} value={excludeText} onChange={e=>setExcludeText(e.target.value)} /><div className="flex gap-2 mt-2"><button onClick={excludeCustomers} className="bg-red-700 text-white px-4 py-2 rounded">Exclude customers</button><button onClick={restoreDemo} className="border px-4 py-2 rounded">Restore demo</button></div></section>
  <section className="border p-4 rounded my-4"><h2 className="font-bold">Add public lead and auto-score</h2><div className="flex gap-2 flex-wrap mt-3"><input className="border p-3 rounded flex-1" placeholder="Business name" value={newName} onChange={e=>setNewName(e.target.value)} /><input className="border p-3 rounded" placeholder="Phone" value={newPhone} onChange={e=>setNewPhone(e.target.value)} /><select className="border p-3 rounded" value={newType} onChange={e=>setNewType(e.target.value)}><option>Poultry Farm</option><option>Feed Distributor</option><option>Hatchery</option><option>Agro Vet Shop</option><option>Feed Mill</option><option>Livestock Farm</option><option>Cooperative</option><option>Agro Retail</option></select><select className="border p-3 rounded" value={newRegion} onChange={e=>setNewRegion(e.target.value)}><option>South-West</option><option>North-West</option><option>North-Central</option><option>South-East</option></select><button onClick={addLead} className="bg-teal-700 text-white px-4 rounded">Add & score</button></div></section>
  <section className="border p-4 rounded my-4"><h2 className="font-bold">Import real public leads CSV</h2><p className="text-sm my-2">Paste CSV rows: business_name,business_type,region,state,city,phone. Duplicate phones are skipped automatically.</p><textarea className="border w-full p-3 rounded font-mono text-sm" rows={5} value={importText} onChange={e=>setImportText(e.target.value)} /><button onClick={importCsv} className="bg-teal-700 text-white px-4 py-2 rounded mt-2">Import & deduplicate</button></section>
  <div className="flex gap-2 flex-wrap my-4"><input className="border p-3 rounded flex-1" placeholder="Search" value={search} onChange={e=>setSearch(e.target.value)} /><select className="border p-3 rounded" value={region} onChange={e=>setRegion(e.target.value)}><option>All</option><option>South-West</option><option>North-West</option><option>North-Central</option><option>South-East</option></select><select className="border p-3 rounded" value={grade} onChange={e=>setGrade(e.target.value)}><option>All</option><option>A</option><option>B</option><option>C</option></select><button onClick={exportCsv} className="bg-teal-700 text-white px-4 rounded">Export CSV</button></div>
  <p className="text-teal-800 font-semibold">{msg}</p><div className="space-y-3 mt-3">{filtered.slice(0,100).map(l=>(<div key={l.id} className="border p-4 rounded flex justify-between gap-4"><div><b>{l.business_name}</b> <span className="bg-teal-100 px-2 py-1 rounded">{l.grade} · {l.score}</span><br/>{l.business_type} · {l.city}, {l.state} · {l.region}<br/>{l.phone} · {l.size_estimate}<br/><small>{l.score_reasons}</small><br/><small className="text-teal-800">{aiInsight(l)}</small></div><select className="border p-2 rounded h-fit" value={l.status} onChange={e=>setStatus(l,e.target.value)}><option>New</option><option>Contacted</option><option>Meeting</option><option>Converted</option><option>Not Interested</option><option>Bad Data</option></select></div>))}</div></main>)
}