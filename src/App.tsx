import { useEffect, useState } from 'react'
import { Tenant } from './types'
import { fetchAllTenants, updateTenantNotes } from './mockApi'
import { TenantTable } from './components/TenantTable'
import { SearchBar } from './components/SearchBar'

const PAGE_SIZE = 20

export default function App() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingDraft, setEditingDraft] = useState('')

  useEffect(() => {
    // NOTE: fetches the ENTIRE tenant table on load — all 5,000 rows — then does
    // "pagination" by slicing the array client-side below. Works fine here, but this is
    // the exact shortcut that looks correct in a demo with 20 rows and falls over once
    // the real dataset is 5,000+ rows (payload size, memory, initial load time).
    //
    // NOTE: also no cleanup — if this component unmounts before the fetch resolves,
    // setTenants still fires on an unmounted component.
    setLoading(true)
    fetchAllTenants().then((data) => {
      setTenants(data)
      setLoading(false)
    })
  }, [])

  function handleDeleted(id: string) {
    setTenants((prev) => prev.filter((t) => t.id !== id))
  }

  function handleEditNotes(id: string) {
    const tenant = tenants.find((t) => t.id === id)
    setEditingId(id)
    setEditingDraft(tenant?.notes ?? '')
  }

  function handleSaveNotes() {
    if (!editingId) return
    const id = editingId
    // NOTE: yet another inline API call, independent of the fetch in useEffect above
    // and the delete call inside TenantRow — three different places each doing their
    // own request + error handling, no shared client.
    updateTenantNotes(id, editingDraft)
      .then(() => {
        setTenants((prev) => prev.map((t) => (t.id === id ? { ...t, notes: editingDraft } : t)))
        setEditingId(null)
      })
      .catch((err) => {
        alert('Failed to save notes: ' + err.message)
      })
  }

  const visibleTenants = searchQuery ? tenants : tenants
  const paginated = visibleTenants.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages = Math.ceil(visibleTenants.length / PAGE_SIZE)

  return (
    <div className="app">
      <h1>RentOk Ops — Tenant Directory (prototype)</h1>
      <p className="hint">
        ~5,000 tenants in this dataset (deliberately — see how the current implementation
        handles that). Try searching quickly, editing notes, and deleting a few rows.
      </p>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        onResults={(results) => {
          setTenants(results)
          setPage(1)
        }}
      />

      {editingId && (
        <div className="notes-editor">
          <textarea value={editingDraft} onChange={(e) => setEditingDraft(e.target.value)} />
          <div>
            <button onClick={handleSaveNotes}>Save</button>
            <button onClick={() => setEditingId(null)}>Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <p>Loading tenants...</p>
      ) : (
        <>
          <TenantTable tenants={paginated} onDeleted={handleDeleted} onEditNotes={handleEditNotes} />
          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Prev
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}
