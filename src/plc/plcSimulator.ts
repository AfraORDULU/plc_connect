export const PLC_IP = '192.168.1.166' //Simüle edilen PLC nin IP adresi

export type PlcMode = 'RUN' | 'STOP'  //PLC'nin çalışma modu

export interface PlcStatus {   //PLC'den okunan bilgilerin şekli
  ip: string
  mode: PlcMode
  latencyMs: number
  cycleCount: number
}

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
  }
}

//Bağlı PLC'den güncel durumu okur (döngü sayacı ilerler, gecikme değişir)
export function readPlcStatus(previous: PlcStatus): PlcStatus {
  return {
    ...previous,
    latencyMs: randomBetween(2, 8),
    cycleCount: previous.cycleCount + randomBetween(3, 6),
  }
}