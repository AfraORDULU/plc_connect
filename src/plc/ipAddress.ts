//Metnin geçerli bir IPv4 adresi olup olmadığını kontrol eder 
export function isValidIPv4(value: string): boolean {
  const parts = value.split('.')

  if (parts.length !== 4) {
    return false
  }

  return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)
}