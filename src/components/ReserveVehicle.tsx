'use client'
import type { ReactNode } from 'react'
import type { Car } from '@/lib/types'
import { buildQuickChatUrl } from '@/lib/whatsapp'
import WhatsappIcon from './WhatsappIcon'
import Icon from './Icon'
import { T } from './RegionalProvider'
import EnquiryForm from './EnquiryForm'

export default function ReserveVehicle({
  car,
  plan,
  event,
  start,
  end,
  location,
  children,
}: {
  car: Car
  start?: string
  end?: string
  location?: string
  plan?: string
  event?: string
  children?: ReactNode
}) {
  const notes = [event, start, end, location]
    .filter((v) => typeof v === 'string')
    .join(' · ')
    .slice(0, 300)
  return (
    <div className="z-vehicle-enquiry">
      <EnquiryForm
        vehicle={car.name}
        kind="rental"
        plan={plan === 'monthly' ? 'monthly' : 'daily'}
        notes={notes}
      />
      {children}
      <a
        href={buildQuickChatUrl(car, plan === 'monthly' ? 'monthly' : 'daily')}
        target="_blank"
        rel="noopener noreferrer"
        className="z-car-whatsapp"
      >
        <WhatsappIcon size={20} />
        <T>Enquire on WhatsApp</T>
        <Icon name="arrow" size={16} />
      </a>
    </div>
  )
}
