import { useEffect, useState } from 'react'

const clock = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Current time where Pedro lives, as HH:MM, wherever the visitor is. */
export function useLocalTime(): string {
  const [time, setTime] = useState(() => clock.format(new Date()))

  useEffect(() => {
    const timer = setInterval(() => setTime(clock.format(new Date())), 10_000)
    return () => clearInterval(timer)
  }, [])

  return time
}
