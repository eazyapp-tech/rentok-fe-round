import { Tenant } from '../types'
import { TenantRow } from './TenantRow'

export function TenantTable({
  tenants,
  onDeleted,
  onEditNotes,
}: {
  tenants: Tenant[]
  onDeleted: (id: string) => void
  onEditNotes: (id: string) => void
}) {
  return (
    <table className="tenant-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Unit</th>
          <th>Rent status</th>
          <th>Notes</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {/* NOTE: keyed by array index rather than a stable tenant id. */}
        {tenants.map((tenant, index) => (
          <TenantRow key={index} tenant={tenant} onDeleted={onDeleted} onEditNotes={onEditNotes} />
        ))}
      </tbody>
    </table>
  )
}
