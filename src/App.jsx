import { useEffect, useState } from 'react'

const KEY = '1now-onboarding-v1'
const EMPTY = { profile: null, vehicles: [], tickets: [] }
const load = () => {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return EMPTY }
}
const read = (e) => {
  e.preventDefault()
  return Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]))
}

function Field({ label, options, area, ...props }) {
  return (
    <label>{label}
      {options ? <select {...props}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : area ? <textarea rows="4" {...props} /> : <input {...props} />}
    </label>
  )
}
const filled = { required: true, pattern: '.*\\S.*' }

function Card({ id, title, done, children }) {
  return (
    <section id={id} className="card">
      <header><h2>{title}</h2>{done !== undefined && <span className={done ? 'tag ok' : 'tag'}>{done ? 'Done' : 'To do'}</span>}</header>
      {children}
    </section>
  )
}

export default function App() {
  const [data, setData] = useState(load)
  const [note, setNote] = useState({})
  const [saveFailed, setSaveFailed] = useState(false)
  const { profile, vehicles, tickets } = data

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); setSaveFailed(false) } catch { setSaveFailed(true) }
  }, [data])

  const priced = vehicles.filter((v) => v.rate).length
  const steps = [
    ['profile', 'Business profile', !!profile],
    ['vehicle', 'First vehicle', vehicles.length > 0],
    ['pricing', 'Daily pricing', vehicles.length > 0 && priced === vehicles.length],
  ]
  const count = steps.filter((s) => s[2]).length
  const next = steps.find((s) => !s[2])

  function saveProfile(e) {
    const p = read(e)
    setData((d) => ({ ...d, profile: p }))
    setNote({ profile: 'Profile saved.' })
  }
  function addVehicle(e) {
    const v = read(e)
    v.plate = v.plate.toUpperCase()
    if (vehicles.some((x) => x.plate === v.plate)) return setNote({ vehicle: `Plate ${v.plate} is already in your fleet.` })
    setData((d) => ({ ...d, vehicles: [...d.vehicles, { ...v, id: Date.now().toString() }] }))
    e.target.reset()
    setNote({ vehicle: `${v.make} ${v.model} added. Set its daily rate next.` })
  }
  function savePrice(e) {
    const { id, rate, deposit } = read(e)
    setData((d) => ({ ...d, vehicles: d.vehicles.map((v) => (v.id === id ? { ...v, rate, deposit } : v)) }))
    e.target.reset()
    setNote({ pricing: 'Rate saved.' })
  }
  function remove(v) {
    setData((d) => ({ ...d, vehicles: d.vehicles.filter((x) => x.id !== v.id) }))
    setNote({ vehicle: `${v.make} ${v.model} removed.` })
  }
  function sendTicket(e) {
    const t = { ...read(e), ref: 'REQ-' + Date.now().toString(36).toUpperCase() }
    setData((d) => ({ ...d, tickets: [t, ...d.tickets] }))
    e.target.reset()
    setNote({ support: `Request ${t.ref} saved. This prototype does not send it to 1Now.` })
  }
  const msg = (k) => <p className="msg" role="status">{note[k]}</p>

  return (
    <main>
      <header className="hero">
        <h1>1Now Operator Onboarding Assistant</h1>
        <p>{next ? `Next step: ${next[1].toLowerCase()}.` : 'First-week setup is complete.'} {count} of 3 done.</p>
        <progress max="3" value={count} aria-label="Onboarding progress" />
        <nav>
          {steps.map(([id, name, done], i) => <a key={id} href={'#' + id} className={done ? 'done' : ''}><b>{done ? '✓' : i + 1}</b>{name}</a>)}
          <a href="#support"><b>?</b>Get help</a>
        </nav>
      </header>
      {saveFailed && <p className="warn" role="alert">Your browser blocked saving. Changes will be lost on refresh.</p>}

      <div className="grid">
        <Card id="profile" title="Business profile" done={steps[0][2]}>
          <form onSubmit={saveProfile}>
            <Field label="Business name" name="business" defaultValue={profile?.business} {...filled} />
            <Field label="Contact name" name="contact" defaultValue={profile?.contact} {...filled} />
            <Field label="Email" name="email" type="email" defaultValue={profile?.email} required />
            <Field label="Phone" name="phone" type="tel" defaultValue={profile?.phone} {...filled} />
            <Field label="City" name="city" defaultValue={profile?.city} {...filled} />
            <button>Save profile</button>
          </form>
          {msg('profile')}
        </Card>

        <Card id="vehicle" title="Add a vehicle" done={steps[1][2]}>
          <form onSubmit={addVehicle}>
            <Field label="Make" name="make" placeholder="Toyota" {...filled} />
            <Field label="Model" name="model" placeholder="Corolla" {...filled} />
            <Field label="Year" name="year" type="number" min="1980" max={new Date().getFullYear() + 1} required />
            <Field label="License plate" name="plate" {...filled} />
            <button>Add vehicle</button>
          </form>
          {msg('vehicle')}
        </Card>

        <Card id="pricing" title="Daily rental pricing" done={steps[2][2]}>
          {vehicles.length === 0 ? <p>Add a vehicle first, then set its daily rate here.</p> : (
            <>
              <form onSubmit={savePrice}>
                <Field label="Vehicle" name="id" options={vehicles.map((v) => [v.id, `${v.make} ${v.model} (${v.plate})`])} />
                <Field label="Daily rate (USD)" name="rate" type="number" min="1" step="0.01" required />
                <Field label="Security deposit (USD, optional)" name="deposit" type="number" min="0" step="0.01" />
                <button>Save rate</button>
              </form>
              {msg('pricing')}
              <ul>{vehicles.map((v) => (
                <li key={v.id}>
                  <span><strong>{v.year} {v.make} {v.model}</strong><small>{v.plate}{v.deposit && `, deposit $${v.deposit}`}</small></span>
                  <span>{v.rate ? `$${v.rate}/day` : 'No rate yet'}</span>
                  <button type="button" className="link" onClick={() => remove(v)}>Remove</button>
                </li>
              ))}</ul>
            </>
          )}
        </Card>

        <Card id="support" title="Ask for support">
          <form onSubmit={sendTicket}>
            <Field label="Topic" name="topic" options={['Account setup', 'Vehicles', 'Pricing', 'Other'].map((t) => [t, t])} />
            <Field label="Reply-to email" name="email" type="email" defaultValue={profile?.email} key={profile?.email} required />
            <Field label="How can we help?" name="message" area required minLength="10" />
            <button>Submit request</button>
          </form>
          {msg('support')}
          {tickets.length > 0 && <ul>{tickets.map((t) => <li key={t.ref}><span><strong>{t.topic}</strong><small>{t.message}</small></span><small>{t.ref}</small></li>)}</ul>}
        </Card>
      </div>
      <footer>Independent assessment prototype. Not an official 1Now integration. Data stays in this browser.</footer>
    </main>
  )
}
