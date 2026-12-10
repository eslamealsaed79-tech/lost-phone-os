from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from pathlib import Path
from pypdf import PdfReader
import json, hashlib

target = Path('public/assets/phase-1-5')
manifest=[]

def draw_pdf(filename, width, height, title, background, draw):
    out=target/filename
    c=canvas.Canvas(str(out),pagesize=(width,height),pageCompression=1,invariant=1)
    c.setTitle(title)
    c.setAuthor('Qamar fictional content')
    c.setSubject('Original fictional document; no personal or account data')
    c.setFillColor(HexColor(background));c.rect(0,0,width,height,fill=1,stroke=0)
    c.setFillColor(HexColor('#17191e'))
    draw(c,width,height)
    c.showPage();c.save()
    reader=PdfReader(out)
    assert len(reader.pages)==1
    assert not reader.trailer['/Root'].get('/OpenAction')
    text=reader.pages[0].extract_text()
    assert text and len(text)>100
    raw=out.read_bytes()
    manifest.append({'id':filename.replace('.pdf',''),'kind':'document','status':'ready','role':'original-document','file':'assets/phase-1-5/'+filename,'mime':'application/pdf','pages':1,'width':width,'height':height,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'title':title,'source':'Original code-authored fictional PDF','author':'Qamar project','license':'Original project content','changes':'Created with standard PDF fonts, no scripts/external resources','text':text,'sourceCode':'artifacts/phase-1-5/assets/create-fictional-pdfs.py'})

def receipt(c,w,h):
    c.setFont('Courier-Bold',22);c.drawCentredString(w/2,h-58,'BEAN & BRICK')
    c.setFont('Courier',12);c.drawCentredString(w/2,h-83,'COFFEE - BAKERY')
    c.drawCentredString(w/2,h-102,'Campus district')
    c.setDash(3,3);c.line(32,h-124,w-32,h-124);c.setDash()
    c.drawString(32,h-151,'15 APR 2025  17:22');c.drawString(32,h-170,'BB-0415-1722')
    c.setDash(3,3);c.line(32,h-190,w-32,h-190);c.setDash()
    c.drawString(32,h-221,'2 x Iced latte');c.drawRightString(w-32,h-221,'150.00')
    c.drawString(32,h-247,'1 x Cinnamon pastry');c.drawRightString(w-32,h-247,'35.00')
    c.setDash(3,3);c.line(32,h-270,w-32,h-270);c.setDash()
    c.setFont('Courier-Bold',16);c.drawString(32,h-301,'TOTAL - EGP');c.drawRightString(w-32,h-301,'185.00')
    c.setFont('Courier',12);c.drawCentredString(w/2,h-355,'Thanks for stopping by.')
    c.drawCentredString(w/2,h-376,'See you next time.')
    c.setFont('Courier',10);c.drawCentredString(w/2,66,'Please keep this copy')
    c.drawCentredString(w/2,48,'Bean & Brick - Campus district')

def seminar(c,w,h):
    c.setStrokeColor(HexColor('#77817b'));c.setLineWidth(9);c.rect(22,22,w-44,h-44,fill=0,stroke=1)
    c.setFillColor(HexColor('#23424d'));c.setFont('Helvetica-Bold',15);c.drawString(60,h-75,'NOUR INSTITUTE - DEPARTMENT BULLETIN')
    c.setFont('Helvetica-Bold',32);c.drawString(60,h-140,'Thursday 17 April')
    c.setFont('Helvetica',23);c.drawString(60,h-185,'11:00 - 12:30')
    c.setFont('Helvetica',26);c.drawString(60,h-245,'A102  >')
    c.setFillColor(HexColor('#a74031'));c.setFont('Helvetica-Bold',42);c.drawString(190,h-245,'B204')
    c.setFillColor(HexColor('#23424d'));c.setFont('Helvetica',17)
    for y,text in [(h-310,'Bring the final slides.'),(h-345,'Survey charts + route notes.'),(h-380,'Check the updated department email.')]:c.drawString(60,y,text)
    c.setFont('Helvetica',13);c.drawString(60,120,'Room update - 15 April 2025, 16:00')
    c.drawString(60,96,'The previous room A102 is no longer available.')
    c.drawString(60,72,'Department office - Spring semester 2025')

draw_pdf('cafe-receipt-enhanced.pdf',360,560,'Bean & Brick receipt BB-0415-1722','#fffdf6',receipt)
draw_pdf('seminar-notice-enhanced.pdf',650,760,'Nour Institute seminar room update','#f8faf3',seminar)
Path('artifacts/phase-1-5/assets/original-pdf-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),'utf-8')
print(json.dumps({'pdfs':len(manifest),'pages':sum(m['pages'] for m in manifest)}))
