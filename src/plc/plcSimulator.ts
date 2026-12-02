export const PLC_IP = '192.168.1.166' //Simüle edilen PLC nin IP adresi

export type PlcMode = 'RUN' | 'STOP'  //PLC'nin çalışma modu

export interface PlcStatus {
  ip: string
  mode: PlcMode
  latencyMs: number
  cycleCount: number
  inputs: boolean[]
  outputs: boolean[]
}

export const IO_COUNT = 8 //PLC'de kaç dijital giriş ve kaç dijital çıkış olduğu

export class PlcConnectionError extends Error {  //Bağlantı kurulamadığında fırlatılan özel hata türü
  constructor(message: string) {
    super(message)
    this.name = 'PlcConnectionError'
  }
}


//Verilen milisaniye kadar bekleyen yardımcı fonksiyon
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

//min max(dahiller) arasında rastgele bir tam sayı üretir
function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

//Verilen IP adresindeki PLC'ye bağlanmayı dener
export async function connectToPlc(ip: string): Promise<PlcStatus> {
  const targetIp = ip.trim()

  //Gerçek ağ bağlantısı zaman alır bunu taklit ediyoruz
  await wait(randomBetween(800, 1500))

  if (targetIp !== PLC_IP) {
    throw new PlcConnectionError(`Bağlantı başarısız: ${targetIp} yanıt vermiyor`)
  }

  return {
    ip: targetIp,
    mode: 'RUN',
    latencyMs: randomBetween(2, 8),
    cycleCount: randomBetween(1000, 1500),
    inputs: Array.from({ length: IO_COUNT }, () => Math.random() < 0.3),
    outputs: Array.from({ length: IO_COUNT }, () => false),
  }
}

export function readPlcStatus(previous: PlcStatus): PlcStatus {
  const isRunning = previous.mode === 'RUN'

  return {
    ...previous,
    latencyMs: randomBetween(2, 8),
    // STOP modunda program çalışmadığı için döngü sayacı ilerlemez
    cycleCount: isRunning ? previous.cycleCount + randomBetween(3, 6) : previous.cycleCount,
    // Sensörler PLC'den bağımsızdır: her okumada küçük bir ihtimalle biri değişir
    inputs: previous.inputs.map((value) => (Math.random() < 0.1 ? !value : value)),
  }
}

// PLC'yi RUN ya da STOP moduna alır
export function setPlcMode(previous: PlcStatus, mode: PlcMode): PlcStatus {
  return {
    ...previous,
    mode,
    // Gerçek PLC'lerde STOP'a geçince güvenlik için bütün çıkışlar kapanır
    outputs: mode === 'STOP' ? previous.outputs.map(() => false) : previous.outputs,
  }
}

// Bir çıkışı açar ya da kapatır (sadece RUN modunda mümkündür)
export function toggleOutput(previous: PlcStatus, index: number): PlcStatus {
  if (previous.mode !== 'RUN') {
    return previous
  }

  return {
    ...previous,
    outputs: previous.outputs.map((value, i) => (i === index ? !value : value)),
  }
}