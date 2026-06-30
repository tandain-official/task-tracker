from PIL import Image

img1 = Image.open('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_3d_transparent.png').convert("RGBA")
img2 = Image.open('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_document_transparent.png').convert("RGBA")

datas1 = img1.load()
datas2 = img2.load()

left, top, right, bottom = 380, 440, 520, 650

for x in range(left, right):
    for y in range(top, bottom):
        r2, g2, b2, a2 = datas2[x, y]
        r1, g1, b1, a1 = datas1[x, y]
        
        if a2 > 20:
            # Paste the document lines from img2
            datas1[x, y] = datas2[x, y]
        else:
            # If img2 is transparent, we need to hide the coffee mug of img1.
            # We do this by filling the area with the shirt color (white),
            # BUT only if img1 was not transparent (so we don't paint white outside the body).
            if a1 > 20:
                datas1[x, y] = (255, 255, 255, 255)
            else:
                datas1[x, y] = (0, 0, 0, 0)

img1.save('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/combined_fixed.png', "PNG")
print("Done")
