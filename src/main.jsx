import React, { useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  AlertTriangle, ArrowUpRight, BarChart3, Check, CheckCircle2, Clipboard,
  Clock3, Copy, Crosshair, FileSpreadsheet, Gauge, Menu, Phone, Sparkles, Target, Upload, Users, X,
} from 'lucide-react'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './styles.css'

const REQUIRED_COLUMNS = ['seller_name', 'calls_made', 'target', 'pipeline_value', 'deals_closed', 'days_deal_stuck', 'last_activity']
const NUMBER_COLUMNS = ['calls_made', 'target', 'pipeline_value', 'deals_closed', 'days_deal_stuck']

const money = (value) => `$${Math.round(value / 1000)}k`
const pct = (value) => Math.round(value * 100)
const attainmentColor = (value) => value >= 0.85 ? '#3a9a73' : value >= 0.7 ? '#d29a3a' : '#d45e56'
const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())

function cleanNumber(value) {
  if (typeof value === 'number') return value
  const cleaned = String(value ?? '').trim().replace(/[,$%\s]/g, '')
  return cleaned === '' ? NaN : Number(cleaned)
}

function normalizeRows(rows) {
  const headers = Object.keys(rows[0] || {}).map((header) => header.trim().toLowerCase())
  const missing = REQUIRED_COLUMNS.filter((column) => !headers.includes(column))
  if (missing.length) throw new Error(`Missing column${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}`)

  const errors = []
  const normalized = rows.map((row, index) => {
    const values = Object.fromEntries(Object.entries(row).map(([key, value]) => [key.trim().toLowerCase(), value]))
    const rowNumber = index + 2
    const parsed = { seller_name: String(values.seller_name ?? '').trim(), last_activity: String(values.last_activity ?? '').trim() || 'No activity recorded' }
    if (!parsed.seller_name) errors.push(`Row ${rowNumber}: seller_name is required.`)
    NUMBER_COLUMNS.forEach((column) => {
      parsed[column] = cleanNumber(values[column])
      if (!Number.isFinite(parsed[column]) || parsed[column] < 0) errors.push(`Row ${rowNumber}: ${column} must be a valid non-negative number.`)
    })
    return { name: parsed.seller_name, initials: parsed.seller_name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(), calls: parsed.calls_made, target: parsed.target, pipeline: parsed.pipeline_value, closed: parsed.deals_closed, stuck: parsed.days_deal_stuck, activity: parsed.last_activity }
  })
  if (!normalized.length) errors.push('The file does not contain any seller rows.')
  if (errors.length) throw new Error(errors.slice(0, 8).join('\n') + (errors.length > 8 ? `\n+${errors.length - 8} more issue(s).` : ''))
  return normalized
}

async function parseFile(file) {
  const extension = file.name.split('.').pop().toLowerCase()
  if (!['csv', 'xlsx'].includes(extension)) throw new Error('Please choose a .csv or .xlsx file.')
  if (extension === 'csv') {
    return new Promise((resolve, reject) => Papa.parse(file, { header: true, skipEmptyLines: true, complete: (result) => { if (result.errors.length) reject(new Error(`Could not read the CSV: ${result.errors[0].message}`)); else resolve(normalizeRows(result.data)) }, error: () => reject(new Error('Could not read the CSV file. Please check its format and try again.')) }))
  }
  const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  if (!sheet) throw new Error('The workbook does not contain a readable sheet.')
  return normalizeRows(XLSX.utils.sheet_to_json(sheet, { defval: '' }))
}

function App() {
  const [reps, setReps] = useState(null)
  const [fileName, setFileName] = useState('')
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [copied, setCopied] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const fileInput = useRef(null)

  const loadFile = async (file) => {
    if (!file) return
    setUploadError('')
    setIsLoading(true)
    try { setReps(await parseFile(file)); setFileName(file.name); setActiveTab('Dashboard') } catch (error) { setUploadError(error.message) } finally { setIsLoading(false) }
  }
  const totals = useMemo(() => reps ? ({ pipeline: reps.reduce((sum, rep) => sum + rep.pipeline, 0), target: reps.reduce((sum, rep) => sum + rep.target, 0), closed: reps.reduce((sum, rep) => sum + rep.closed, 0), calls: reps.reduce((sum, rep) => sum + rep.calls, 0) }) : null, [reps])
  const averageCalls = reps ? totals.calls / reps.length : 0
  const rankedReps = reps ? [...reps].sort((a, b) => b.pipeline - a.pipeline) : []
  const topRep = rankedReps[0]
  const recommendations = useMemo(() => reps ? reps.map((rep) => {
    const items = []
    if (rep.stuck > 5) items.push({ type: 'high', icon: AlertTriangle, text: `Escalate the ${rep.stuck}-day stuck deal before the next customer touchpoint.` })
    if (rep.pipeline / rep.target < 0.7) items.push({ type: 'medium', icon: Target, text: 'Needs more pipeline activity to close the coverage gap.' })
    if (rep.calls < averageCalls) items.push({ type: 'medium', icon: Phone, text: 'Increase outreach to get back toward the team call pace.' })
    if (!items.length) items.push({ type: 'positive', icon: CheckCircle2, text: 'On track, maintain pace and protect the current momentum.' })
    return { ...rep, attainment: rep.pipeline / rep.target, items }
  }) : [], [averageCalls, reps])
  const huddleScript = reps && topRep ? `GOOD MORNING, TEAM — ${dateLabel.toUpperCase()}

TEAM PULSE
We are carrying ${money(totals.pipeline)} in pipeline against a ${money(totals.target)} target, putting the team at ${pct(totals.pipeline / totals.target)}% attainment with ${totals.closed} deals closed today.

TOP PERFORMER
${topRep.name} leads the group at ${pct(topRep.pipeline / topRep.target)}% attainment with ${money(topRep.pipeline)} in pipeline and ${topRep.closed} closed deals. Call out the discovery quality and share what is working.

NEEDS ATTENTION TODAY
${recommendations.filter((rep) => rep.items.some((item) => item.type === 'high')).map((rep) => `- ${rep.name}: ${rep.stuck}-day stuck deal needs an escalation path.`).join('\n') || 'No high-priority flags today. Keep the focus on conversion.'}

FOCUS AREAS
${recommendations.map((rep) => `- ${rep.name}: ${rep.items[0].text}`).join('\n')}` : ''
  const copyScript = async () => { await navigator.clipboard.writeText(huddleScript); setCopied(true); setTimeout(() => setCopied(false), 1800) }
  const downloadTemplate = () => { const blob = new Blob([`${REQUIRED_COLUMNS.join(',')}\nMaya Chen,31,180000,218000,3,2,Booked a technical discovery with Northstar\n`], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'sales-choreography-template.csv'; anchor.click(); URL.revokeObjectURL(url) }

  if (!reps) return <UploadScreen fileInput={fileInput} loadFile={loadFile} downloadTemplate={downloadTemplate} uploadError={uploadError} isDragging={isDragging} setIsDragging={setIsDragging} isLoading={isLoading} />
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-mark"><Crosshair size={20} /></div><div><strong>Choreography</strong><span>Sales intelligence</span></div></div><div className="sidebar-label">Workspace</div><nav>{['Dashboard', 'Recommendations', 'Huddle Script'].map((tab, index) => <button key={tab} className={activeTab === tab ? 'nav-item active' : 'nav-item'} onClick={() => setActiveTab(tab)}><span className="nav-icon">{index === 0 ? <BarChart3 size={18} /> : index === 1 ? <Sparkles size={18} /> : <Clipboard size={18} />}</span>{tab}{activeTab === tab && <ArrowUpRight size={15} className="nav-arrow" />}</button>)}</nav><div className="sidebar-footer"><div className="avatar">SM</div><div><strong>Sales Manager</strong><span>Morning huddle</span></div><Menu size={17} /></div></aside>
    <main className="main-content"><header className="topbar"><div className="mobile-brand"><div className="brand-mark"><Crosshair size={18} /></div><strong>Choreography</strong></div><div className="date-chip"><Clock3 size={15} /> {dateLabel}</div><div className="live-status"><span></span> Live workspace</div><button className="upload-again" onClick={() => { setReps(null); setFileName(''); setUploadError('') }}><Upload size={15} /> Upload new file</button></header><section className="page-heading"><div><p className="eyebrow">Daily command center</p><h1>{activeTab === 'Dashboard' ? 'Good morning, team.' : activeTab}</h1><p className="subheading">Turn today&apos;s signals into a sharper sales conversation.</p></div><div className="heading-actions"><span className="loaded-note"><FileSpreadsheet size={15} /> Loaded from {fileName} · {reps.length} sellers</span><button className="primary-button" onClick={() => setActiveTab('Huddle Script')}><Sparkles size={17} /> Prepare huddle</button></div></section>{activeTab === 'Dashboard' && <Dashboard totals={totals} reps={reps} />}{activeTab === 'Recommendations' && <Recommendations recommendations={recommendations} />}{activeTab === 'Huddle Script' && <HuddleScript script={huddleScript} copied={copied} onCopy={copyScript} />}</main>
  </div>
}

function UploadScreen({ fileInput, loadFile, downloadTemplate, uploadError, isDragging, setIsDragging, isLoading }) { return <main className="upload-screen"><div className="upload-orbit orbit-one"></div><div className="upload-orbit orbit-two"></div><header className="upload-header"><div className="brand-mark"><Crosshair size={20} /></div><div><strong>Choreography</strong><span>Sales intelligence</span></div><span className="upload-date">{dateLabel}</span></header><section className="upload-content"><div className="upload-copy"><p className="eyebrow">Your daily sales ritual</p><h1>Start the day with a clearer view.</h1><p>Drop in your team&apos;s numbers and turn raw activity into the conversation that moves deals forward.</p></div><div className={`drop-zone ${isDragging ? 'dragging' : ''} ${isLoading ? 'loading' : ''}`} onClick={() => fileInput.current?.click()} onDragOver={(event) => { event.preventDefault(); setIsDragging(true) }} onDragLeave={() => setIsDragging(false)} onDrop={(event) => { event.preventDefault(); setIsDragging(false); loadFile(event.dataTransfer.files[0]) }}><input ref={fileInput} type="file" accept=".csv,.xlsx" onChange={(event) => loadFile(event.target.files[0])} /><div className="drop-icon"><Upload size={24} /></div><strong>{isLoading ? 'Reading your numbers...' : 'Drop your daily file here'}</strong><span>or click to browse · CSV or XLSX</span><button type="button" className="browse-button">Choose file</button></div>{uploadError && <div className="upload-error"><X size={18} /><pre>{uploadError}</pre></div>}<button className="template-button" onClick={downloadTemplate}><FileSpreadsheet size={16} /> Download sample template</button><p className="privacy-note">Everything stays in your browser. Nothing is uploaded to a server.</p></section></main> }

function Dashboard({ totals, reps }) { const chartData = reps.map((rep) => ({ ...rep, attainment: rep.pipeline / rep.target })); return <div className="content-stack"><div className="metric-grid"><Metric icon={Gauge} label="Team attainment" value={`${pct(totals.pipeline / totals.target)}%`} detail={`${money(totals.pipeline)} / ${money(totals.target)} target`} accent="green" /><Metric icon={BarChart3} label="Total pipeline" value={money(totals.pipeline)} detail={`${money(totals.target)} team target`} accent="gold" /><Metric icon={CheckCircle2} label="Deals closed today" value={totals.closed} detail={`Across ${reps.length} active sellers`} accent="blue" /></div><section className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">Coverage by seller</p><h2>Pipeline vs target</h2></div><div className="legend"><span><i className="dot green"></i>85%+ on track</span><span><i className="dot gold"></i>70–85%</span><span><i className="dot red"></i>&lt;70%</span></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height={280}><BarChart data={chartData} margin={{ top: 12, right: 12, left: -18, bottom: 0 }} barGap={8}><CartesianGrid vertical={false} stroke="#e7e9e4" /><XAxis dataKey="name" tick={{ fill: '#68746f', fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis tickFormatter={money} tick={{ fill: '#89918e', fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip formatter={(value) => money(value)} contentStyle={{ border: '1px solid #dfe4dd', borderRadius: 10, boxShadow: '0 8px 24px rgba(28, 49, 43, .1)' }} /><Bar dataKey="pipeline" name="Pipeline" radius={[5, 5, 0, 0]}>{chartData.map((entry) => <Cell key={entry.name} fill={attainmentColor(entry.attainment)} />)}</Bar><Bar dataKey="target" name="Target" fill="#d8ddd6" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></section><section className="panel"><div className="panel-heading"><div><p className="eyebrow">Rep activity</p><h2>Team scoreboard</h2></div><span className="muted-label">Updated just now</span></div><div className="table-wrap"><table><thead><tr><th>Seller</th><th>Calls today</th><th>Pipeline</th><th>Target</th><th>Attainment</th><th>Latest activity</th></tr></thead><tbody>{chartData.map((rep) => <tr key={rep.name}><td><div className="rep-cell"><div className="rep-avatar">{rep.initials}</div><strong>{rep.name}</strong></div></td><td>{rep.calls}</td><td>{money(rep.pipeline)}</td><td className="table-muted">{money(rep.target)}</td><td><span className="attainment-badge" style={{ color: attainmentColor(rep.attainment), background: `${attainmentColor(rep.attainment)}18` }}>{pct(rep.attainment)}%</span></td><td className="activity">{rep.activity}</td></tr>)}</tbody></table></div></section></div> }
function Metric({ icon: Icon, label, value, detail, accent }) { return <div className="metric-card"><div className={`metric-icon ${accent}`}><Icon size={19} /></div><div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><span className="metric-detail">{detail}</span></div></div> }
function Recommendations({ recommendations }) { return <div className="content-stack"><div className="section-intro"><div><p className="eyebrow">Rule-based coaching cues</p><h2>Where the team needs your attention</h2></div><span className="signal-count"><Sparkles size={15} /> {recommendations.reduce((sum, rep) => sum + rep.items.length, 0)} signals detected</span></div><div className="recommendation-grid">{recommendations.map((rep) => <article className="recommendation-card" key={rep.name}><div className="card-top"><div className="rep-cell"><div className="rep-avatar">{rep.initials}</div><div><strong>{rep.name}</strong><span className="card-subline">{money(rep.pipeline)} pipeline · {pct(rep.attainment)}% attainment</span></div></div><span className="call-count"><Phone size={14} /> {rep.calls}</span></div><div className="recommendation-list">{rep.items.map((item) => { const Icon = item.icon; return <div className={`recommendation ${item.type}`} key={item.text}><Icon size={17} /><span>{item.text}</span></div> })}</div></article>)}</div></div> }
function HuddleScript({ script, copied, onCopy }) { return <div className="content-stack"><div className="script-hero"><div className="script-icon"><Sparkles size={21} /></div><div><p className="eyebrow">AI-assisted, fully local</p><h2>Your huddle, composed.</h2><p>Use this brief to open the room with context, celebrate momentum, and name the next move.</p></div></div><section className="panel script-panel"><div className="panel-heading"><div><p className="eyebrow">Morning huddle brief</p><h2>Today&apos;s team sync</h2></div><button className="secondary-button" onClick={onCopy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy script'}</button></div><pre>{script}</pre></section></div> }

createRoot(document.getElementById('root')).render(<App />)
