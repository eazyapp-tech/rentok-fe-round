import { Tenant } from '../types'
import { deleteTenantRequest } from '../mockApi'

export function TenantRow({
  tenant,
  onDeleted,
  onEditNotes,
}: {
  tenant: Tenant
  onDeleted: (id: string) => void
  onEditNotes: (id: string) => void
}) {
  function handleDelete() {
    // NOTE: removes from the UI immediately, assuming the request will succeed.
    // No rollback if the request actually fails.
    onDeleted(tenant.id)
    deleteTenantRequest(tenant.id).catch((err) => {
      console.error('Delete failed silently:', err)
      // NOTE: the row is already gone from the UI at this point. The user has no idea
      // the delete actually failed on the backend.
    })
  }

  return (
    <tr>
      <td>{tenant.name}</td>
      <td>{tenant.unit}</td>
      <td>
        <span className={`status-badge ${tenant.rentStatus}`}>{tenant.rentStatus}</span>
      </td>
      <td>
        {/* NOTE: notes are rendered as rich text so ops staff can bold/highlight things.
            Currently done by directly injecting whatever was typed. */}
        <div
          className="notes-cell"
          dangerouslySetInnerHTML={{ __html: tenant.notes || '<em>no notes</em>' }}
        />
      </td>
      <td>
        <button onClick={() => onEditNotes(tenant.id)}>Edit notes</button>
        <button onClick={handleDelete}>Delete</button>
      </td>
    </tr>
  )
}
