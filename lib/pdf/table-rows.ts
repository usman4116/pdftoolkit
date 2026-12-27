export type PositionedText = { text:string; x:number; y:number; height:number };
export type TextLine = { page:number; items:PositionedText[] };
export type CsvRow = { id:number; page:number; cells:string[]; include:boolean };

export function groupTextLines(items:PositionedText[],page:number):TextLine[] {
  const sorted=items.filter(i=>i.text.trim() && Number.isFinite(i.x) && Number.isFinite(i.y)).sort((a,b)=>a.y-b.y || a.x-b.x);
  const lines:TextLine[]=[];
  for(const item of sorted){
    const last=lines[lines.length-1];
    if(last && Math.abs(last.items[0].y-item.y)<=Math.max(1.5,Math.min(4,item.height*.4))){last.items.push(item);}
    else lines.push({page,items:[item]});
  }
  return lines.map(line=>({...line,items:line.items.sort((a,b)=>a.x-b.x)}));
}

export function isDatedLine(line:TextLine):boolean {
  const s=line.items.map(x=>x.text).join(' ').trim();
  return /^(?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}(?:[-/.]\d{2,4})?|\d{1,2}[ -][A-Za-z]{3,9}(?:[ ,/-]+\d{2,4})?|[A-Za-z]{3,9}[ -]\d{1,2}(?:[ ,/-]+\d{2,4})?)\b/.test(s);
}

export function parseBoundaries(value:string):number[] {
 if(!value.trim())return [];
 const values=value.split(',').map(x=>Number(x.trim()));
 if(values.length>11 || values.some((x,i)=>!Number.isFinite(x)||x<=0||x>=100||(i>0&&x<=values[i-1])))throw new Error('Enter increasing column boundaries between 0 and 100, separated by commas (maximum 11).');
 return values;
}
export function buildRows(lines:TextLine[],cuts:number[],bankMode:boolean):CsvRow[]{
 return lines.map((line,id)=>{
  const cells=Array.from({length:cuts.length+1},()=> '');
  for(const item of line.items){ const col=cuts.findIndex(c=>item.x<c); const i=col<0?cuts.length:col; cells[i]+=(cells[i]?' ':'')+item.text.trim(); }
  return {id,page:line.page,cells,include:bankMode?isDatedLine(line):cells.filter(Boolean).length>1};
 });
}
// Escape RFC 4180 cells, and neutralize potential spreadsheet formulas. Preserve ordinary negative numeric values.
export function escapeCsvCell(value:string):string {
 let text=value;
 const trimmed=text.trimStart();
 if(/^[=+@-]/.test(trimmed) && !/^-\d+(?:[.,]\d+)*$/.test(trimmed) || /^[\t\r\n]/.test(text))text="'"+text;
 return '"'+text.replace(/"/g,'""')+'"';
}
export function rowsToCsv(headers:string[],rows:CsvRow[]):string {
 return [headers,...rows.filter(r=>r.include).map(r=>r.cells)].map(row=>row.map(escapeCsvCell).join(',')).join('\r\n')+'\r\n';
}
