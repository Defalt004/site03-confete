"""Teste de fumaça da Confete (Playwright Python, API síncrona).

Uso:   npm run build && python -P tests-browser/smoke.py
Servidor: usa SMOKE_URL se definida; senão usa http://127.0.0.1:4178 se já estiver no ar;
senão sobe `node scripts/serve.mjs` por conta própria e encerra no fim.
"""
import datetime
import os
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent
PORTA_PADRAO = 4178
falhas = []

# Dados fictícios, com marcas improváveis para detectar vazamento.
DADOS = {
    "guests": "73",
    "city": "Cidade Ficticia Zzyx",
    "notes": "Observacao ficticia QWERTY-98765",
}


def check(nome, ok, detalhe=""):
    print(("PASS " if ok else "FAIL ") + nome + (f" -> {detalhe}" if detalhe and not ok else ""))
    if not ok:
        falhas.append(nome)


def no_ar(url):
    try:
        with urllib.request.urlopen(url, timeout=2) as r:
            return r.status == 200
    except Exception:
        return False


def porta_livre():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def iniciar_servidor():
    url = os.environ.get("SMOKE_URL")
    if url:
        return url.rstrip("/") + "/", None
    padrao = f"http://127.0.0.1:{PORTA_PADRAO}/"
    if no_ar(padrao):
        return padrao, None
    if not (RAIZ / "dist" / "index.html").exists():
        sys.exit("Pasta dist/ ausente. Execute npm run build antes do teste.")
    porta = porta_livre()
    proc = subprocess.Popen(["node", "scripts/serve.mjs"], cwd=RAIZ, env={**os.environ, "CONFETE_PORT": str(porta)},
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    url = f"http://127.0.0.1:{porta}/"
    for _ in range(100):
        if no_ar(url):
            return url, proc
        time.sleep(0.1)
    proc.kill()
    sys.exit("O servidor local não respondeu.")


def vazou(texto):
    texto = texto or ""
    from urllib.parse import quote, unquote_plus
    bruto = unquote_plus(texto)
    return [v for v in DADOS.values() if v in texto or v in bruto or quote(v) in texto]


def rodar_cenario(browser, base, nome, **opcoes):
    context = browser.new_context(**opcoes)
    page = context.new_page()
    erros = []
    requisicoes = []
    page.on("pageerror", lambda e: erros.append("pageerror: " + str(e)))
    page.on("console", lambda m: erros.append("console: " + m.text) if m.type == "error" else None)

    resp = page.goto(base, wait_until="load")
    check(f"[{nome}] status 200", resp is not None and resp.status == 200, getattr(resp, "status", None))
    page.wait_for_function("() => document.querySelectorAll('h1').length > 0")
    check(f"[{nome}] título presente", bool(page.title().strip()), repr(page.title()))
    check(f"[{nome}] exatamente um H1", page.locator("h1").count() == 1, page.locator("h1").count())

    # Daqui em diante, registra tudo o que sai do navegador.
    page.on("request", lambda r: requisicoes.append((r.method, r.url, r.post_data or "")))

    page.locator("button:visible", has_text="Montar orçamento").first.click()
    dialogo = page.locator("dialog[open]")
    dialogo.wait_for(state="visible")
    form = dialogo.locator("form")
    form.locator("select[name=format]").select_option("Brunch")
    form.locator("input[name=guests]").fill(DADOS["guests"])
    data = (datetime.date.today() + datetime.timedelta(days=400)).isoformat()
    form.locator("input[name=date]").fill(data)
    form.locator("input[name=city]").fill(DADOS["city"])
    form.locator("textarea[name=notes]").fill(DADOS["notes"])
    form.locator("button[type=submit]").click()

    page.wait_for_function("() => { const p = document.querySelector('dialog[open] pre'); return !!p && p.textContent.length > 0; }")
    resumo = dialogo.locator("pre").inner_text()
    check(f"[{nome}] prévia mostra os dados informados",
          all(v in resumo for v in DADOS.values()) and "Brunch" in resumo, resumo[:120])
    check(f"[{nome}] dados não aparecem na URL", not vazou(page.url) and "?" not in page.url.split("#")[0],
          page.url)
    saidas = [(m, u) for m, u, _ in requisicoes if not u.startswith("data:") and not u.startswith("blob:")]
    check(f"[{nome}] nenhuma requisição de rede dispara ao gerar a prévia",
          all(m == "GET" for m, _ in saidas), saidas[:3])
    check(f"[{nome}] dados não aparecem em requisição de rede",
          not any(vazou(u) or vazou(corpo) for _, u, corpo in requisicoes), [u for _, u, _ in requisicoes][:3])

    # Botão do WhatsApp: window.open é interceptado, então nada sai do navegador; só conferimos o endereço.
    page.evaluate("() => { window.__abertas = []; window.open = (u) => { window.__abertas.push(String(u)); return null; }; }")
    dialogo.get_by_role("button", name="Enviar pelo WhatsApp").click()
    page.wait_for_function("() => window.__abertas.length > 0")
    destino = page.evaluate("() => window.__abertas[0]")
    check(f"[{nome}] WhatsApp abre https://wa.me/ ou api.whatsapp.com",
          destino.startswith("https://wa.me/") or destino.startswith("https://api.whatsapp.com"), destino[:60])

    check(f"[{nome}] sem erros de console/pageerror", not erros, erros[:3])
    context.close()


def main():
    base, proc = iniciar_servidor()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            rodar_cenario(browser, base, "desktop 1440x900", viewport={"width": 1440, "height": 900})
            rodar_cenario(browser, base, "celular 390x844 toque", viewport={"width": 390, "height": 844},
                          has_touch=True, is_mobile=True)
            rodar_cenario(browser, base, "movimento reduzido", viewport={"width": 1440, "height": 900},
                          reduced_motion="reduce")
            browser.close()
    finally:
        if proc:
            proc.terminate()
    print("\n" + ("FALHOU: " + ", ".join(falhas) if falhas else "Tudo certo."))
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
