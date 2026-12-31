import sys
from PIL import Image
S='/tmp/claude-0/s/963269571415/scratchpad/'; a=[Image.open(S+x+'.png').convert('RGB') for x in sys.argv[2:]]; W=max(x.width for x in a); o=Image.new('RGB',(W,sum(x.height for x in a)));y=0
for x in a:o.paste(x,(0,y));y+=x.height
o.save(S+sys.argv[1]+'.png')
