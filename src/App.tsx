import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { connectToPlc, PlcConnectionError, readPlcStatus } from './plc/plcSimulator'
import type { PlcStatus } from './plc/plcSimulator'
import './App.css'

type ConnectionState =
  | { status: 'idle' }
  | { status: 'connecting'; ip: string }
  | { status: 'online'; plc: PlcStatus }
  | { status: 'error'; message: string }

function App() {
  const [ip, setIp] = useState('')
  const [connection, setConnection] = useState<ConnectionState>({ status: 'idle' })

  async function handleConnect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setConnection({ status: 'connecting', ip })

    try {
      const plc = await connectToPlc(ip)
      setConnection({ status: 'online', plc })
    } catch (error) {
      const message =
        error instanceof PlcConnectionError ? error.message : 'Beklenmeyen bir hata oluştu'
      setConnection({ status: 'error', message })
    }
  }

  function handleDisconnect() {
    setConnection({ status: 'idle' })
  }

  const isConnecting = connection.status === 'connecting'
  const plc = connection.status === 'online' ? connection.plc : null
  
  const isOnline = plc !== null

  useEffect(() => {
    if (!isOnline) return

    const timer = setInterval(() => {
      setConnection((current) =>
        current.status === 'online'
          ? { status: 'online', plc: readPlcStatus(current.plc) }
          : current,
      )
    }, 1000)

    return () => clearInterval(timer)
  }, [isOnline])

  return (
    <main className="app">
      <section className="card">
        <header className="card-header">
          <div>
            <h1>PLC Connect</h1>
            <p>Simüle edilmiş PLC bağlantı paneli</p>
          </div>
          <span className="badge">SIM</span>
        </header>

        <form className="connect-form" onSubmit={handleConnect}>
          <label htmlFor="plc-ip">PLC IP adresi</label>
          <div className="input-row">
            <input
              id="plc-ip"
              type="text"
              value={ip}
              onChange={(event) => setIp(event.target.value)}
              placeholder="192.168.1.166"
              autoComplete="off"
              disabled={isConnecting || plc !== null}
            />
            {plc ? (
              <button key="disconnect" className="btn btn-secondary" type="button" onClick={handleDisconnect}>
                Bağlantıyı kes
              </button>
            ) : (
              <button key="connect" className="btn btn-primary" type="submit" disabled={isConnecting}>
                Bağlan
              </button>
            )}
          </div>
        </form>

        <div className={`status status-${connection.status}`}>
          <span className="status-dot" aria-hidden="true" />
          {connection.status === 'idle' && <p>Bağlı değil</p>}
          {connection.status === 'connecting' && <p>{connection.ip} adresine bağlanılıyor...</p>}
          {connection.status === 'online' && <p>PLC çevrimiçi · {connection.plc.ip}</p>}
          {connection.status === 'error' && <p role="alert">{connection.message}</p>}
        </div>

        <dl className="metrics">
          <div>
            <dt>Durum</dt>
            <dd>{plc ? plc.mode : '—'}</dd>
          </div>
          <div>
            <dt>Gecikme</dt>
            <dd>{plc ? `${plc.latencyMs} ms` : '—'}</dd>
          </div>
          <div>
            <dt>Döngü sayacı</dt>
            <dd>{plc ? plc.cycleCount : '—'}</dd>
          </div>
        </dl>
      </section>
    </main>
  )
}

export default App