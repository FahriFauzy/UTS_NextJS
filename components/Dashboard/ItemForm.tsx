'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '@/lib/api';
import { Item } from '@/types/item';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const formSchema = z.object({
  deskripsi: z.string().optional(),
  tanggal_pengambilan: z.string().min(1, 'Tanggal wajib diisi'),
  tingkat_kematangan_id: z.string().min(1, 'Pilih tingkat kematangan'),
  gambar: z.any().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ItemFormProps {
  item?: Item | null;
  onSuccess: () => void;
  onClose: () => void;
}

export default function ItemForm({ item, onSuccess, onClose }: ItemFormProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tingkatList, setTingkatList] = useState<any[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deskripsi: '',
      tanggal_pengambilan: '',
      tingkat_kematangan_id: '',
      gambar: undefined,
    },
  });

  // Ambil data tingkat kematangan
  useEffect(() => {
    const fetchTingkat = async () => {
      try {
        const res = await api.get('/tingkat-kematangan');
        setTingkatList(res.data);
      } catch {
        toast.error('Gagal memuat tingkat kematangan');
      }
    };

    fetchTingkat();
  }, []);

  // Handle edit
  useEffect(() => {
    if (item) {
      form.reset({
        deskripsi: item.deskripsi ?? '',
        tanggal_pengambilan: item.tanggal_pengambilan,
        tingkat_kematangan_id: item.tingkat_kematangan?.id?.toString() || '',
        gambar: undefined,
      });

      setPreview(`http://localhost:8000/storage/${item.gambar}`);
    } else {
      form.reset();
      setPreview(null);
    }
  }, [item, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      form.setValue('gambar', file);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setLoading(true);

    const formData = new FormData();
    formData.append('deskripsi', values.deskripsi ?? '');
    formData.append('tanggal_pengambilan', values.tanggal_pengambilan);
    formData.append('tingkat_kematangan_id', values.tingkat_kematangan_id);

    if (values.gambar instanceof File) {
      formData.append('gambar', values.gambar);
    }

    try {
      if (item?.id) {
        await api.post(`/items/${item.id}?_method=PUT`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Item berhasil diupdate');
      } else {
        await api.post('/items', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Item berhasil ditambahkan');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">

        {/* DESKRIPSI */}
        <FormField
          control={form.control}
          name="deskripsi"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Deskripsi</FormLabel>
              <FormControl>
                <Input placeholder="Keterangan..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* TANGGAL */}
        <FormField
          control={form.control}
          name="tanggal_pengambilan"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal Pengambilan</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* DROPDOWN KEMATANGAN */}
        <FormField
          control={form.control}
          name="tingkat_kematangan_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tingkat Kematangan</FormLabel>
              <FormControl>
                <select {...field} className="w-full border rounded px-3 py-2">
                  <option value="">-- Pilih --</option>
                  {tingkatList.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nama}
                    </option>
                  ))}
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* GAMBAR */}
        <FormItem>
          <FormLabel>Gambar</FormLabel>
          <FormControl>
            <Input
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              onChange={handleFileChange}
            />
          </FormControl>
        </FormItem>

        {/* PREVIEW */}
        {preview && (
          <div>
            <img src={preview} className="w-40 h-40 object-cover rounded" />
          </div>
        )}

        {/* BUTTON */}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Menyimpan...' : item ? 'Update' : 'Tambah'}
          </Button>
        </div>
      </form>
    </Form>
  );
}