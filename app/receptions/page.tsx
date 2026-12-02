import type { Metadata } from 'next'
import { ReceptionsScreen } from '@/components/stock/receptions-screen'

export const metadata: Metadata = {
  title: 'Réceptions',
  description: 'Enregistrement et suivi des lots de réactifs reçus par scan GTIN ou saisie rapide.',
}

export default function ReceptionsPage() {
  return <ReceptionsScreen />
}
