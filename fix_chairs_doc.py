from PIL import Image

img = Image.open('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_document_transparent.png')
datas = img.getdata()
width, height = img.size

newData = []
for i, item in enumerate(datas):
    x = i % width
    y = i // width
    r, g, b, a = item
    
    # Lime green detection: High green, lower blue.
    if a > 0 and g > b + 30 and g > r - 30:
        # Chairs are on the far left and far right
        if (x < 350 or x > 650):
            # Change to white
            newData.append((255, 255, 255, a))
            continue
    newData.append(item)

img.putdata(newData)
img.save('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_document_transparent.png', "PNG")
print("Done")
