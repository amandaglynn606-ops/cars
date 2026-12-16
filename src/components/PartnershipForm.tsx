import type { PartnershipType } from '@/lib/partnership'
import EnquiryForm from './EnquiryForm'

export default function PartnershipForm({ initialType }: { initialType: PartnershipType }) {
  return (
    <div className="z-partner-form">
      <EnquiryForm kind={initialType} />
    </div>
  )
}
