'use client';
import {useState} from 'react';
import {FileSpreadsheet,ShieldCheck} from 'lucide-react';
import {extractTableLines} from '@/lib/pdf/extract-table-lines';
import {buildRows,parseBoundaries,rowsToCsv,type TextLine,type CsvRow} from '@/lib/pdf/table-rows';
import {downloadBlob} from '@/lib/utils';

const box='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-700';
const input='w-full rounded-lg border border-slate-300 bg-transparent p-2 dark:border-slate-600';
const btn='rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 hover:bg-red-700';
export function PdfTableTool({bank}:{bank:boolean}){
 const [file,setFile]=useState<File|null>(null),[lines,setLines]=useState<TextLine[]>([]),[rows,setRows]=useState<CsvRow[]>([]),[headers,setHeaders]=useState<string[]>([]),[cuts,setCuts]=useState(bank?'18,58,72,86':'25,50,75'),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState(''),[filter,setFilter]=useState(bank),[page,setPage]=useState(0);
 const select=(f:File|null)=>{setFile(f);setLines([]);setRows([]);setHeaders([]);setError('');setNotice('');setPage(0);};
 const apply=(source:TextLine[],dated=filter)=>{const boundaries=parseBoundaries(cuts);setRows(buildRows(source,boundaries,dated));setHeaders(Array.from({length:boundaries.length+1},(_,i)=>bank&&boundaries.length===4?['Date','Description','Debit','Credit','Balance'][i]:`Column ${i+1}`));setPage(0);};
 async function extract(){if(!file)return;setError('');setNotice('');setBusy(true);setRows([]);setLines([]);try{if(file.size>50*1024*1024)throw new Error('Choose a PDF smaller than 50 MB.');parseBoundaries(cuts);const {lines,blankPages}=await extractTableLines(file);setLines(lines);apply(lines);setNotice(lines.length?`${lines.length} text rows found. ${blankPages.length?`No selectable text on page(s) ${blankPages.join(', ')}. `:''}Review included rows and every value before exporting.`:'No selectable text found. Scanned/image-only PDFs need OCR first.');}catch(e){setError(e instanceof Error?e.message:'Unable to read PDF. Check that it contains selectable text and is not password-protected.');}finally{setBusy(false);}}
 function rebuild(){try{apply(lines);setError('');}catch(e){setError((e as Error).message);}}
 function update(id:number,i:number,value:string){setRows(prev=>prev.map(r=>r.id===id?{...r,cells:r.cells.map((c,j)=>j===i?value:c)}:r));}
 const included=rows.filter(r=>r.include).length;
 return <section className="mx-auto mt-8 max-w-6xl space-y-5" aria-label="PDF table editor">
  <div className={`${box} space-y-4`}>
   <p className="flex gap-2 text-sm text-emerald-700 dark:text-emerald-300"><ShieldCheck size={18}/> Your PDF stays in this browser. No upload, no ad script, no document storage.</p>
   <label className="block text-sm font-semibold">Choose a text-based PDF (up to 50 MB, 200 pages)<input aria-label="Choose PDF file" type="file" accept="application/pdf,.pdf" disabled={busy} onChange={e=>select(e.target.files?.[0]||null)} className={`${input} mt-2`}/></label>
   <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-end"><label className="block text-sm font-semibold">Column boundaries (% from left of page)<input aria-label="Column boundaries" value={cuts} onChange={e=>setCuts(e.target.value)} className={`${input} mt-2`} disabled={busy}/></label><button className={btn} onClick={extract} disabled={!file||busy}>{busy?'Reading PDF…':'Extract PDF rows'}</button></div>
   <p className="text-xs text-slate-500">Example: 25,50,75 makes four columns. Change percentages to match the PDF's layout, then rebuild. One text fragment is assigned to the column where it starts; split or wrapped descriptions may need manual correction.</p>
   {bank&&<label className="flex items-center gap-2 text-sm"><input checked={filter} type="checkbox" onChange={e=>setFilter(e.target.checked)}/> Preselect only rows beginning with a recognizable date</label>}
   {rows.length>0&&<button className="rounded-xl border px-4 py-2 text-sm" onClick={rebuild}>Rebuild from PDF (resets edits)</button>}
   {notice&&<p role="status" className="text-sm text-slate-700 dark:text-slate-300">{notice}</p>}{error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
  </div>
  {rows.length>0&&<div className={box}><div className="flex flex-wrap gap-3 items-center justify-between"><div><h2 className="font-bold">Review & edit extracted rows</h2><p className="text-xs text-slate-500">{included} selected of {rows.length}. Headers and values are editable. Exclude repeated headers, balances, or unrelated text.</p></div><div className="flex flex-wrap gap-2"><button className="border rounded-lg px-3 py-2 text-xs" onClick={()=>setRows(rs=>rs.map(r=>({...r,include:true})))}>Select all</button><button className="border rounded-lg px-3 py-2 text-xs" onClick={()=>setRows(rs=>rs.map(r=>({...r,include:false})))}>Clear selection</button><button className={btn} disabled={!included} onClick={()=>downloadBlob(new Blob(['\uFEFF',rowsToCsv(headers,rows)],{type:'text/csv;charset=utf-8'}),`${file?.name.replace(/\.pdf$/i,'')||'document'}-table.csv`)}><FileSpreadsheet className="inline mr-1" size={16}/> Download CSV</button></div></div>
  <div className="overflow-x-auto mt-4"><table className="w-full text-sm"><thead><tr><th scope="col">Include</th><th scope="col">Page</th>{headers.map((h,i)=><th scope="col" key={i}><input aria-label={`Column ${i+1} header`} value={h} onChange={e=>setHeaders(hs=>hs.map((v,j)=>i===j?e.target.value:v))} className={`${input} min-w-32`}/></th>)}</tr></thead><tbody>{rows.slice(page*100,page*100+100).map(r=><tr key={r.id} className="border-t dark:border-slate-700"><td className="p-2 text-center"><input aria-label={`Include row ${r.id+1}`} type="checkbox" checked={r.include} onChange={e=>setRows(rs=>rs.map(a=>a.id===r.id?{...a,include:e.target.checked}:a))}/></td><td className="p-2">{r.page}</td>{r.cells.map((v,i)=><td className="p-1" key={i}><input aria-label={`Row ${r.id+1}, column ${i+1}`} className={`${input} min-w-32`} value={v} onChange={e=>update(r.id,i,e.target.value)}/></td>)}</tr>)}</tbody></table></div>
  <div className="mt-4 flex justify-between text-sm"><button disabled={!page} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page+1} of {Math.ceil(rows.length/100)}</span><button disabled={(page+1)*100>=rows.length} onClick={()=>setPage(p=>p+1)}>Next</button></div>
  </div>}
  <button onClick={()=>{select(null);document.querySelector<HTMLInputElement>('input[aria-label="Choose PDF file"]')!.value='';}} className="text-sm underline" disabled={busy}>Clear file & extracted data</button>
 </section>;
}
