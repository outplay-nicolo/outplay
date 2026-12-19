# Aggiunge ?v=<versione> a script e css locali in index.html, così i browser non mescolano file vecchi e nuovi.
import re, time
v = time.strftime('%Y%m%d%H%M%S')
s = open('index.html').read()
s = re.sub(r'window.OP_VER="\d*"', 'window.OP_VER="' + v + '"', s)
s = re.sub(r'(<script src="(?!https?:)[^"?]+\.js)(\?v=\d+)?(")', lambda m: m.group(1) + '?v=' + v + m.group(3), s)
s = re.sub(r'(<link rel="stylesheet" href="(?!https?:)[^"?]+\.css)(\?v=\d+)?(")', lambda m: m.group(1) + '?v=' + v + m.group(3), s)
s = re.sub(r'(href="(?!https?:)games\.css)(\?v=\d+)?(")', lambda m: m.group(1) + '?v=' + v + m.group(3), s)
open('index.html', 'w').write(s)
open('version.json', 'w').write('{"v":"' + v + '"}')
s2 = open('index.html').read()
print(v)
