import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  IO_COUNT,
  PlcConnectionError,
  connectToPlc,
  readPlcStatus,
  setPlcMode,
  toggleOutput,
} from './plc/plcSimulator'
import type { PlcStatus } from './plc/plcSimulator'
import { isValidIPv4 } from './plc/ipAddress'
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

    const targetIp = ip.trim()

    if (targetIp === '') {
      setConnection({ status: 'error', message: 'Lütfen bir IP adresi girin' })
      return
    }

    if (!isValidIPv4(targetIp)) {
      setConnection({
        status: 'error',
        message: `Geçersiz IP adresi: "${targetIp}". Örnek biçim: 192.168.1.166`,
      })
      return
    }

    setConnection({ status: 'connecting', ip: targetIp })

    try {
      const plc = await connectToPlc(targetIp)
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

  //Bağlıysak PLC bilgisini verilen fonksiyonla günceller
  function updatePlc(update: (plc: PlcStatus) => PlcStatus) {
    setConnection((current) =>
      current.status === 'online' ? { status: 'online', plc: update(current.plc) } : current,
    )
  }

  function handleToggleMode() {
    updatePlc((current) => setPlcMode(current, current.mode === 'RUN' ? 'STOP' : 'RUN'))
  }

  function handleToggleOutput(index: number) {
    updatePlc((current) => toggleOutput(current, index))
  }

  const isConnecting = connection.status === 'connecting'
  const plc = connection.status === 'online' ? connection.plc : null
  const isOnline = plc !== null
  const isRunning = plc?.mode === 'RUN'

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

        <div className="layout">
          <div className="connection">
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
                <dd className={plc?.mode === 'STOP' ? 'is-stopped' : undefined}>{plc ? plc.mode : '—'}</dd>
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
          </div>

          <aside className="io-panel">
            <div className="io-header">
              <h2>Giriş / Çıkış</h2>
              <button
                type="button"
                className={`btn btn-mode ${isRunning ? 'is-running' : ''}`}
                onClick={handleToggleMode}
                disabled={!plc}
              >
                {isRunning ? '■ STOP' : '▶ RUN'}
              </button>
            </div>

            <h3>Dijital girişler</h3>
            <ul className="io-grid">
              {Array.from({ length: IO_COUNT }, (_, index) => {
                const isOn = plc?.inputs[index] ?? false
                return (
                  <li key={index} className={`io-item io-input ${isOn ? 'is-on' : ''}`}>
                    <span className="led" aria-hidden="true" />
                    I0.{index}
                  </li>
                )
              })}
            </ul>

            <h3>Dijital çıkışlar</h3>
            <ul className="io-grid">
              {Array.from({ length: IO_COUNT }, (_, index) => {
                const isOn = plc?.outputs[index] ?? false
                return (
                  <li key={index}>
                    <button
                      type="button"
                      className={`io-item io-output ${isOn ? 'is-on' : ''}`}
                      onClick={() => handleToggleOutput(index)}
                      disabled={!isRunning}
                      aria-pressed={isOn}
                    >
                      <span className="led" aria-hidden="true" />
                      Q0.{index}
                    </button>
                  </li>
                )
              })}
            </ul>

            <p className="io-hint">
              {!plc && 'Değerleri görmek için PLC’ye bağlanın.'}
              {plc && isRunning && 'Çıkışlara tıklayarak açıp kapatabilirsiniz.'}
              {plc && !isRunning && 'PLC STOP modunda: tüm çıkışlar kapalı.'}
            </p>
          </aside>
        </div>
      </section>
    </main>
  )
}

export default App