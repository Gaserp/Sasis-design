-- Ekspor semua proyek aktif sebagai SATU dokumen JSON (dipakai workflow cadangan).
-- Tidak menyertakan tautan bagi (share_token) maupun thumbnail.
-- Kolom `data` = isi desain persis seperti yang disimpan aplikasi.
select coalesce(jsonb_pretty(jsonb_agg(
         jsonb_build_object(
           'id', p.id, 'name', p.name, 'mode', p.mode, 'rev', p.rev,
           'pages', p.pages, 'els', p.els,
           'created_at', p.created_at, 'created_by', p.created_by,
           'updated_at', p.updated_at, 'updated_by', p.updated_by,
           'data', p.data)
         order by p.updated_at desc)), '[]')
  from sasis.projects p
 where p.deleted_at is null;
