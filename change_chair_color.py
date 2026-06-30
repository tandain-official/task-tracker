from PIL import Image

img = Image.open('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_3d_transparent.png')
datas = img.getdata()
width, height = img.size

newData = []
for i, item in enumerate(datas):
    x = i % width
    y = i // width
    r, g, b, a = item
    
    # Lime green detection: High green, lower blue.
    # Lime green typically has G > 150, B < 150
    if a > 0 and g > b + 30 and g > r - 30:
        # If it's on the far left or far right (where the chairs are)
        # The laptop/mug are in the center.
        if (x < 350 or x > 650):
            # Change to white
            newData.append((255, 255, 255, a))
            continue
    newData.append(item)

img.putdata(newData)
img.save('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_3d_transparent.png', "PNG")
print("Done")
