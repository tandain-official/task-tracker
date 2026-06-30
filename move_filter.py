import re

with open("src/pages/TicketDetail.jsx", "r") as f:
    content = f.read()

idx_start_filter = content.find("<div ref={filterMenuRef}")
idx_end_filter = content.find("              </div>\n\n              <div style={{display: 'flex', gap: '16px', alignItems: 'center'}}>")
filter_block = content[idx_start_filter:idx_end_filter]

new_content = content[:idx_start_filter] + content[idx_end_filter:]

idx_new_task = new_content.find("New Task</button>\n")
idx_insert = new_content.find("\n", idx_new_task) + 1

# Make sure indentation is correct. Since the extracted block starts with `                <div ref=`, it should be fine.
final_content = new_content[:idx_insert] + filter_block + new_content[idx_insert:]

with open("src/pages/TicketDetail.jsx", "w") as f:
    f.write(final_content)
print("Done")
