import { searchTenants } from '../mockApi'
import { Tenant } from '../types'

export function SearchBar({
  value,
  onChange,
  onResults,
}: {
  value: string
  onChange: (v: string) => void
  onResults: (tenants: Tenant[]) => void
}) {
  function handleChange(v: string) {
    onChange(v)
    // NOTE: fires a request on every single keystroke, with no debounce and no
    // cancellation of the previous in-flight request. Because search latency is variable,
    // a slower earlier response can land AFTER a faster later one and overwrite it with
    // stale results.
    searchTenants(v).then((results) => {
      onResults(results)
    })
  }

  return (
    <input
      className="search-input"
      placeholder="Search by name or unit..."
      value={value}
      onChange={(e) => handleChange(e.target.value)}
    />
  )
}
