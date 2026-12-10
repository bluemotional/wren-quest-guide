"""Regenerate the English field guide from the pinned, free RestedXP source."""
import json
import re
import sys
from pathlib import Path
from urllib.request import urlopen

REV = "1de98e5234f31b4c8baab99d9cb7ef9b00d26128"
URL = f"https://raw.githubusercontent.com/RestedXP/RXPGuides/{REV}/Guides/forever/Alliance-1-13_Human.lua"
source = Path(sys.argv[1]).read_text() if len(sys.argv) == 2 else urlopen(URL).read().decode()
chapter = source.split("RXPGuides.RegisterGuide([[", 1)[1].split("]])", 1)[0]
assert "#name 1-6 Northshire" in chapter and "#forever" in chapter

def clean(value):
    value = re.sub(r'\|T.*?\|t|\|cRXP_[A-Z]+_|\|r|::\d+', '', value)
    # The RXP colour category ends at its first underscore after RXP_.
    return value.strip().removeprefix('|').strip()

# Convert raw world positions using the per-axis calibration printed in this
# chapter's own --c: map annotations. Only this map is covered.
pairs = re.findall(r'\.goto 1429/0,(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)[^\n]*?--c:1429,([\d.]+),([\d.]+)', chapter)
def calibrate(axis):
    samples = [(float(v[axis]), float(v[axis+2])) for v in pairs]
    lo, hi = min(samples), max(samples)
    scale = (hi[1]-lo[1])/(hi[0]-lo[0])
    offset = lo[1]-scale*lo[0]
    assert max(abs(x*scale+offset-y) for x,y in samples) < 0.02
    return lambda x: round(x*scale+offset,1)
map_x, map_y = calibrate(0), calibrate(1)
records = []
names = {}
for block in re.split(r'^step\b',chapter, flags=re.M)[1:]:
    header, _, body = block.partition('\n')
    quest_ids = list(dict.fromkeys(map(int,re.findall(r'^\s*\.(?:accept|turnin|complete|isOnQuest)\s+(\d+)',body,re.M))))
    lines=[]
    for raw in body.splitlines():
        line=raw.strip()
        if line.startswith(('#season','#hardcore','#softcore','.isQuestTurnedIn','.isOnQuest','.isQuestAvailable','.target','.mob')):
            lines.append(clean(line))
        if line.startswith('.goto'):
            m=re.match(r'\.goto 1429/0,(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)',line)
            if m and not any(x.startswith('Map ') for x in lines[-1:]):
                lines.append(f'Map {map_x(float(m[1]))}, {map_y(float(m[2]))}')
        if '>>' in line:
            note=clean(line.split('>>',1)[1])
            if note:lines.append(note)
        if line.startswith('.complete') and '--' in line:
            lines.append(clean(line.split('--',1)[1]))
        match=re.match(r'\.accept (\d+).*?>>\s*Accept\s+(.+?)(?:\s*<<.*)?$',line,re.I)
        if match:names[int(match[1])]=clean(match[2])
    if not lines: continue
    records.append(dict(step=len(records)+1,condition=header.strip().removeprefix('<<').strip(),quest_ids=quest_ids,notes=list(dict.fromkeys(lines))))
assert len(names)==30
guide={'titles':names,'steps':records}
Path('data/northshire.json').write_text(json.dumps(guide,indent=2)+'\n')
payload=json.dumps(guide,separators=(',',':'))
assert '$guide$' not in payload
Path('supabase/migrations/202612100002_northshire.sql').write_text("insert into public.guide_chapters(slug, content) values ('forever-human-northshire-en', $guide$"+payload+"$guide$::jsonb) on conflict(slug) do update set content=excluded.content;\n")
print(len(names),'quests,',len(records),'source steps')
