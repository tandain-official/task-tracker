from PIL import Image

img1 = Image.open('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_3d_transparent.png').convert("RGBA")
img2 = Image.open('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_document_transparent.png').convert("RGBA")

datas1 = img1.load()
datas2 = img2.load()

# Bounding box for the hand/object area.
# The man is on the left, holding it out towards the center.
# Let's try x: 380 to 520, y: 440 to 650
left, top, right, bottom = 380, 440, 520, 650

for x in range(left, right):
    for y in range(top, bottom):
        datas1[x, y] = datas2[x, y]

img1.save('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/combined.png', "PNG")
print("Done")
