import tkinter as tk
from tkinter import scrolledtext, messagebox
from bs4 import BeautifulSoup
import re

# ================== THE CLEANING FUNCTION (same logic) ==================
def clean_cambridge_html(raw_html):
    soup = BeautifulSoup(raw_html, 'html.parser')

    # Remove CEFR‑level badges (A1, B2, C1, C2, T, S, I, etc.)
    badge_pattern = re.compile(r'^\s*(A[12]|B[12]|C[12]?|T|[A-Z])\s*$')
    for div in soup.find_all('div', class_='cefr-level'):
        text = div.get_text(' ', strip=True)
        if badge_pattern.match(text) or not text:
            div.decompose()

    # Convert every <amp-accordion> to <details>/<summary>
    for amp_acc in soup.find_all('amp-accordion'):
        details = soup.new_tag('details', **{'class': 'daccord'})
        for section in amp_acc.find_all('section', recursive=False):
            header = section.find('header')
            if header:
                summary = soup.new_tag('summary',
                                       **{'class': header.get('class', ['daccord_h'])})
                for i_tag in header.find_all('i'):
                    i_tag.decompose()
                summary.extend(list(header.children))
                details.append(summary)

            content_div = section.find('div')
            if content_div:
                new_content = soup.new_tag('div',
                                           **{'class': content_div.get('class', [])})
                new_content.extend(list(content_div.children))
                details.append(new_content)
            else:
                remaining = [child for child in section.children if child != header]
                if remaining:
                    wrap = soup.new_tag('div')
                    for child in remaining:
                        wrap.append(child)
                    details.append(wrap)

        amp_acc.replace_with(details)

    # Remove any leftover <amp-...> tags
    for tag in soup.find_all(lambda t: t.name.startswith('amp-')):
        tag.unwrap()

    # Remove empty ad placeholders
    for div in soup.find_all('div', id='ad_ringlinkslot'):
        if not div.get_text(strip=True):
            div.decompose()

    return str(soup)

# ================== SIMPLE TKINTER GUI ==================
def run_cleaner():
    dirty = input_text.get("1.0", tk.END).strip()
    if not dirty:
        messagebox.showwarning("No input", "Please paste some HTML first.")
        return
    cleaned = clean_cambridge_html(dirty)
    output_text.delete("1.0", tk.END)
    output_text.insert("1.0", cleaned)

def copy_to_clipboard():
    cleaned = output_text.get("1.0", tk.END).rstrip()
    if not cleaned:
        messagebox.showwarning("Nothing to copy", "The output is empty.")
        return
    root.clipboard_clear()
    root.clipboard_append(cleaned)
    messagebox.showinfo("Copied", "Cleaned HTML copied to clipboard!")

# Build window
root = tk.Tk()
root.title("Cambridge HTML Cleaner for Anki")
root.geometry("1100x650")
root.resizable(True, True)

# --- Left frame (input) ---
frame_left = tk.Frame(root)
frame_left.pack(side=tk.LEFT, fill=tk.BOTH, expand=True, padx=10, pady=10)

tk.Label(frame_left, text="Paste raw HTML here", font=("Arial", 11, "bold")).pack(anchor="w")
input_text = scrolledtext.ScrolledText(frame_left, wrap=tk.WORD, font=("Consolas", 10))
input_text.pack(fill=tk.BOTH, expand=True)

# --- Right frame (output) ---
frame_right = tk.Frame(root)
frame_right.pack(side=tk.RIGHT, fill=tk.BOTH, expand=True, padx=10, pady=10)

tk.Label(frame_right, text="Cleaned HTML", font=("Arial", 11, "bold")).pack(anchor="w")
output_text = scrolledtext.ScrolledText(frame_right, wrap=tk.WORD, font=("Consolas", 10))
output_text.pack(fill=tk.BOTH, expand=True)

# --- Button row at bottom ---
button_frame = tk.Frame(root)
button_frame.pack(side=tk.BOTTOM, fill=tk.X, padx=10, pady=10)

clean_btn = tk.Button(button_frame, text="Clean HTML", command=run_cleaner,
                      bg="#4CAF50", fg="white", font=("Arial", 11, "bold"),
                      padx=20, pady=5)
clean_btn.pack(side=tk.LEFT, padx=5)

copy_btn = tk.Button(button_frame, text="Copy to Clipboard", command=copy_to_clipboard,
                     bg="#2196F3", fg="white", font=("Arial", 11),
                     padx=20, pady=5)
copy_btn.pack(side=tk.LEFT, padx=5)

root.mainloop()