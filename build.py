import base64, re, subprocess, pathlib
root = pathlib.Path(__file__).parent
run = lambda *a: subprocess.run(a, cwd=root, check=True)
run("npx", "@tailwindcss/cli", "-i", "src/styles.css", "-o", "dist/app.css", "--minify")
run("npx", "esbuild", "src/App.tsx", "--bundle", "--minify", "--jsx=automatic", '--define:process.env.NODE_ENV="production"', "--outfile=dist/app.js")
fonts = ""
for fam, pkg, weights in [("Cormorant Garamond", "cormorant-garamond", [700]), ("Manrope", "manrope", [400, 600, 800])]:
    for w in weights:
        css = (root / f"node_modules/@fontsource/{pkg}/{w}.css").read_text()
        for block in re.findall(r"@font-face\s*{[^}]*}", css):
            m = re.search(rf"files/({pkg}-(latin|cyrillic)-{w}-normal\.woff2)", block)
            if not m: continue
            data = base64.b64encode((root / f"node_modules/@fontsource/{pkg}/files/{m[1]}").read_bytes()).decode()
            rng = re.search(r"unicode-range:[^;}]+", block)[0]
            fonts += f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{data}) format('woff2');{rng}}}"
js = (root / "dist/app.js").read_text().replace("</script", "<\\/script")
page = f'<title>Christmas Gift Dice</title>\n<style>{fonts}{(root / "dist/app.css").read_text()}</style>\n<div id="root"></div>\n<script>{js}</script>\n'
(root / "dist/page.html").write_text(page)
(root / "dist/Christmas Gift Dice.html").write_text('<!doctype html>\n<html lang="ru">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' + page)
print(len(page) // 1024, "KB")
