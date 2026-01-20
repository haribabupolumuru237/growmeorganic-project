import { useEffect, useState, useCallback } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import type { Artwork, ApiResponse } from './types';

function App() {
  // Table data
  const [artworks, setArtworks] = useState<Artwork[]>([]);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Loading
  const [loading, setLoading] = useState(false);

  // Persist selected IDs across pages
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Fetch data (server-side pagination)
  const fetchArtworks = useCallback(async (pageNumber: number) => {
    try {
      setLoading(true);

      const response = await fetch(
        `https://api.artic.edu/api/v1/artworks?page=${pageNumber}`
      );

      const json: ApiResponse = await response.json();

      setArtworks(json.data);
      setTotalRecords(json.pagination.total);
    } catch (err) {
      console.error('Error fetching artworks', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch when page changes
  useEffect(() => {
    fetchArtworks(page);
  }, [page, fetchArtworks]);

  // Convert selected IDs → selected rows (current page only)
  const selectedRows = artworks.filter((art) => selectedIds.has(art.id));

  // Checkbox selection handler
  const onSelectionChange = (e: { value: Artwork[] }) => {
    const newSet = new Set(selectedIds);

    // Remove current page IDs
    artworks.forEach((art) => newSet.delete(art.id));

    // Add newly selected IDs
    e.value.forEach((art) => newSet.add(art.id));

    setSelectedIds(newSet);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>GrowMeOrganic React Internship Assignment</h2>

      <p>Total Records: {totalRecords}</p>
      <p>Selected Rows: {selectedIds.size}</p>

      <DataTable
        value={artworks}
        loading={loading}
        paginator
        rows={12}
        totalRecords={totalRecords}
        lazy
        onPage={(e) => setPage((e.page ?? 0) + 1)}
        dataKey="id"
        selection={selectedRows as any}
        onSelectionChange={onSelectionChange}
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Start Date" />
        <Column field="date_end" header="End Date" />
      </DataTable>
    </div>
  );
}

export default App;
