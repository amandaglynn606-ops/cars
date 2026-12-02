import { localizedMetadata } from '@/lib/language-server'
import VehicleDetail, { vehicleMetadata, type VehicleDetailProps } from '@/components/VehicleDetail'
 const sourceMetadata = (props: VehicleDetailProps) => vehicleMetadata(props)
export default function Page(props: VehicleDetailProps) {
  return <VehicleDetail {...props} />
}

export async function generateMetadata(...args: Parameters<typeof sourceMetadata>) { return localizedMetadata(await sourceMetadata(...args)) }
