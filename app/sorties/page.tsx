import type { Metadata } from 'next'
import { SortiesScreen } from '@/components/stock/sorties-screen'

export const metadata: Metadata = {
  title: 'Sorties',
  description: 'Enregistrement des sorties de réactifs vers les salles et impression des étiquettes 4×2 cm.',
}

export default function SortiesPage() {
  return <SortiesScreen />
}
