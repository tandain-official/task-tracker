from PIL import Image

img = Image.open('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_document.png').convert("RGBA")
datas = img.getdata()

newData = []
for item in datas:
    r, g, b, a = item
    luminance = 0.299*r + 0.587*g + 0.114*b
    if luminance < 60:
        newData.append((r, g, b, 0))
    elif luminance < 120:
        alpha = int((luminance - 60) / 60.0 * 255)
        newData.append((r, g, b, alpha))
    else:
        newData.append(item)

img.putdata(newData)
img.save('/Users/masman/Documents/007. Personal Projects/002. Task Tracker/public/professional_handshake_document_transparent.png', "PNG")
print("Done")
