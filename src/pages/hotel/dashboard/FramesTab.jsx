import React from 'react'
import { Check } from 'lucide-react'
import SectionHeader from '../../../components/SectionHeader'

const FRAMES = [
  {
    id: 'royal',
    name: 'Royal Palace',
    tagline: 'Elegant dining experience',
    description: 'Dark wood background with double gold ornamental border and elegant serif typography',
    preview: 'bg-gradient-to-br from-amber-900 to-amber-700 border-4 border-yellow-600',
    inner: 'bg-white/10 border-2 border-yellow-500',
    text: 'font-serif text-yellow-100'
  },
  {
    id: 'modern',
    name: 'Modern Luxe',
    tagline: 'Contemporary fine dining',
    description: 'Navy gradient background with minimal neon geometric corners and modern sans-serif typography',
    preview: 'bg-gradient-to-br from-blue-900 to-indigo-800',
    inner: 'bg-white/10 border-l-4 border-r-4 border-cyan-400',
    text: 'font-sans text-cyan-100'
  },
  {
    id: 'botanical',
    name: 'Botanical Garden',
    tagline: 'Fresh organic dining',
    description: 'Soft mint watercolor background with floral corner decoration and organic elegant typography',
    preview: 'bg-gradient-to-br from-green-200 to-green-100',
    inner: 'bg-white/30 border-2 border-green-300',
    text: 'font-serif text-green-800'
  }
]

const FramesTab = ({ hotel, saveHotel }) => (
  <div>
    <SectionHeader title="Menu style" description="Pick the frame guests see around your menu. Changes apply instantly." />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {FRAMES.map((frame) => {
        const selected = hotel.frameStyle === frame.id
        return (
          <button
            key={frame.id}
            type="button"
            onClick={() => !selected && saveHotel({ frameStyle: frame.id }, 'Menu style updated')}
            aria-pressed={selected}
            className={`card text-left border-2 transition-shadow hover:shadow-md ${selected ? 'border-brand-500' : 'border-transparent'}`}
          >
            <div className={`p-4 rounded-lg mb-4 ${frame.preview}`}>
              <div className={`p-4 rounded ${frame.inner}`}>
                <p className={`text-2xl text-center mb-2 ${frame.text}`}>{frame.name}</p>
                <p className={`text-center text-sm opacity-80 ${frame.text}`}>{frame.tagline}</p>
              </div>
            </div>
            <p className="font-semibold mb-2">{frame.name}</p>
            <p className="text-sm text-gray-600 mb-4">{frame.description}</p>
            {selected && (
              <span className="flex items-center text-green-600 text-sm"><Check className="h-4 w-4 mr-2" /> Selected</span>
            )}
          </button>
        )
      })}
    </div>
  </div>
)

export default FramesTab
