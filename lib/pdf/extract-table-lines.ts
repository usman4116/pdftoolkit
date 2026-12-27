import {getPdfJs} from './pdfjs-init';
import {groupTextLines,type TextLine,type PositionedText} from './table-rows';

// Local PDF worker only. No URL or upload; no external fonts/CMap downloads.
export async function extractTableLines(file:File):Promise<{lines:TextLine[]; blankPages:number[]}> {
 const pdfjs=await getPdfJs();
 if(!pdfjs)throw new Error('Open this tool in a browser.');
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,useSystemFonts:false});
 const lines:TextLine[]=[]; const blankPages:number[]=[];
 try {
  const doc=await task.promise;
  if(doc.numPages>200)throw new Error('This tool supports up to 200 pages at a time. Split longer files first.');
  for(let n=1;n<=doc.numPages;n++){
   const page=await doc.getPage(n); const viewport=page.getViewport({scale:1});
   const content=await page.getTextContent(); const items:PositionedText[]=[];
   for(const item of content.items){
    if(!('str' in item) || !item.str.trim())continue;
    const [x,y]=viewport.convertToViewportPoint(item.transform[4],item.transform[5]);
    items.push({text:item.str,x:x/viewport.width*100,y,height:Number(item.height)||10});
   }
   if(!items.length)blankPages.push(n);
   lines.push(...groupTextLines(items,n));
   if(lines.length>10_000)throw new Error('More than 10,000 text rows detected. Split the PDF into smaller files.');
   page.cleanup();
  }
  return {lines,blankPages};
 } finally {await task.destroy();}
}
