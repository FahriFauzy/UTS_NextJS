'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Item } from '@/types/item';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';



export default function ItemTable({ onEdit }: { onEdit: (item: Item) => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [filter, setFilter] = useState('');
  const [tingkatList, setTingkatList] = useState<any[]>([]);

  const fetchItems = async () => {
  try {
    const res = await api.get('/items', {
      params: {
        page,
        tingkat_kematangan_id: filter,
      },
    });

    setItems(res.data.data);
    setLastPage(res.data.last_page);
  } catch {
    toast.error('Gagal memuat data');
  }
};

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus?')) return;
    try {
      await api.delete(`/items/${id}`);
      toast.success('Item dihapus');
      fetchItems();
    } catch {
      toast.error('Gagal menghapus');
    }
  };

  useEffect(() => {
    const fetchTingkat = async () => {
      const res = await api.get('/tingkat-kematangan');
      setTingkatList(res.data);
    };

  fetchTingkat();
}, []);

  useEffect(() => {
  fetchItems();
}, [page, filter]);


  return (
   <div className="flex flex-col min-h-[70vh]">

    <div className="space-y-4 flex-1">
      {/* 🔽 FILTER */}
      <div className="flex gap-3">
        <select
          value={filter}
          onChange={(e) => {
            setPage(1);
            setFilter(e.target.value);
          }}
          className="border px-3 py-2 rounded"
        >
          <option value="">Semua</option>
          {tingkatList.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nama}
            </option>
          ))}
        </select>
      </div>

      {/* 🔽 TABLE */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gambar</TableHead>
              <TableHead>Deskripsi</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Kematangan</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <img
                    src={`http://localhost:8000/storage/${item.gambar}`}
                    alt="gambar"
                    className="h-12 w-12 object-cover rounded"
                  />
                </TableCell>

                <TableCell className="font-medium">
                  {item.deskripsi ?? '-'}
                </TableCell>

                <TableCell>
                  {item.tanggal_pengambilan}
                </TableCell>

                <TableCell>
                  {item.tingkat_kematangan?.nama ?? '-'}
                </TableCell>

                <TableCell className="text-right space-x-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(item)}>
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => item.id && handleDelete(item.id)}
                  >
                    Hapus
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 🔽 PAGINATION */}
      
      <div className="flex justify-center gap-2 mt-auto pt-4">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="px-3 py-1 border rounded"
        >
          Prev
        </button>

        <span>
          Page {page} / {lastPage}
        </span>

        <button
          disabled={page === lastPage}
          onClick={() => setPage(page + 1)}
          className="px-3 py-1 border rounded"
        >
          Next
        </button>
      </div>

    </div>
</div>
);
}