# made-up notes for tests
import random,zipfile,io,struct,zlib
def png(c):
  raw=b''.join(b'\0'+bytes(c)*60 for _ in range(40));ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d));return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',60,40,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
def make(path,n=300,seed=4):
  R=random.Random(seed);T='garden cooking travel music work health birds rivers cities trains maps winter summer family football cinema painting coffee bread tea mountains history language'.split();K=['poem','story','thought','journal']
  W='the quiet morning opened slowly over a small town where people were already carrying boxes of oranges past the old station and nobody asked why because every winter began like this'.split()
  z=zipfile.ZipFile(path,'w')
  for i in range(n):
    y=R.randint(2019,2026);a=R.choice(T);j=T.index(a);g=[R.choice(K),a]+[T[(j+R.choice([1,1,2,7]))%len(T)] for _ in range(R.randint(0,2))]+[str(y)];d=f'{y}-{R.randint(1,12):02}-{R.randint(1,28):02}T{R.randint(6,22):02}:15:00Z'
    z.writestr(f'Made up {i}.md',f"---\ntags: [{', '.join(dict.fromkeys(g))}]\ncreated: {d}\nedited: {d}\n---\n\n"+'\n'.join(' '.join(R.choices(W,k=R.randint(5,12))) for _ in range(R.randint(1,9)))+'\n')
  z.writestr('Pie list.md','---\ntags: [cooking]\n---\n\n# Shopping\n- [x] apples\n- [ ] flour & "sugar" <1kg>\n\n1. Peel\n2. Bake\n\nThen\n\n1. Eat\n\n> A quote\n\n**bold** and *soft* and `code` [[Made up 3]]\n---\n- one\n- two\n')
  z.writestr('Arabic.md','---\ntags: [language]\n---\n\nصباح الخير يا صديقي\nهذا سطر ثان مع **كلمة** مهمة\n\nEnglish line after.\n')
  z.writestr('Sky.md','---\ntags: [travel]\nphoto: "Media/sky.png"\n---\n\nA photo 🙂\n');z.writestr('Media/sky.png',png((90,140,210)));z.close()
if __name__=='__main__':make('fake.zip')
