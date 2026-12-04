"""Gera as poses do Companheiro ControlPlus a partir da arte de referência.

Uso (fora do app, só quando a arte mudar):
    python -m venv .venv && .venv/bin/pip install "rembg[cpu]" pillow numpy
    .venv/bin/python scripts/mascote/gerar_poses.py referencia.png assets/images/mascote

Passos:
1. Recorta o robô triste (esquerda) e o feliz (direita) da imagem 1536 x 1024,
   sem as faixas de texto "RECAÍDA" / "PROGRESSO".
2. Remove o fundo com o modelo u2net (rembg). O canal alfa da arte original não
   serve: é um "falso transparente" irregular.
3. Deriva a pose neutra da feliz: apaga olhos e boca fechados do visor (difusão a
   partir da borda escura) e desenha olhos abertos com brilho e um sorriso leve.
4. Coloca as três no mesmo quadro (mesma linha do chão) e salva em WebP.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove

RECORTES = {"triste": (80, 90, 680, 810), "feliz": (830, 50, 1420, 810)}
# Visor da pose feliz (coordenadas no recorte "feliz"): elipse inclinada 10°.
VISOR = {"centro": (282, 216), "raios": (132, 80), "inclinacao": 10, "caixa": (140, 125, 425, 320)}
OLHOS = ((230, 236), (368, 212))  # centros dos olhos abertos
COR_OLHO = (232, 121, 249, 255)


def recortar(ref: Image.Image) -> dict:
    sessao = new_session("u2net")
    return {nome: remove(ref.crop(caixa), session=sessao) for nome, caixa in RECORTES.items()}


def pose_neutra(feliz: Image.Image) -> Image.Image:
    a = np.array(feliz.convert("RGBA")).astype(np.float32)
    x0, y0, x1, y1 = VISOR["caixa"]
    regiao = a[y0:y1, x0:x1, :3]
    (cx, cy), (rx, ry) = VISOR["centro"], VISOR["raios"]
    elipse = Image.new("L", feliz.size, 0)
    ImageDraw.Draw(elipse).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    dentro = np.array(elipse.rotate(VISOR["inclinacao"], center=(cx, cy)))[y0:y1, x0:x1] > 0
    brilho = Image.fromarray(((regiao.max(axis=2) > 22) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(11))
    mascara = (np.array(brilho) > 0) & dentro
    preenchido = regiao.copy()
    for _ in range(1500):  # cada pixel apagado vira a média dos vizinhos
        p = np.pad(preenchido, ((1, 1), (1, 1), (0, 0)), mode="edge")
        media = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
        preenchido = np.where(mascara[..., None], media, regiao)
    a[y0:y1, x0:x1, :3] = preenchido
    base = Image.fromarray(a.astype(np.uint8), "RGBA")

    rosto = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(rosto)
    for ox, oy in OLHOS:
        d.rounded_rectangle((ox - 17, oy - 24, ox + 17, oy + 24), radius=16, fill=COR_OLHO)
    (lx, ly), (rx2, ry2) = OLHOS
    mx, my = (lx + rx2) // 2 + 4, (ly + ry2) // 2 + 42
    d.arc((mx - 22, my - 14, mx + 22, my + 14), start=15, end=165, fill=COR_OLHO, width=7)
    rosto = rosto.rotate(VISOR["inclinacao"], center=((lx + rx2) / 2, (ly + ry2) / 2), resample=Image.BICUBIC)
    halo = rosto.filter(ImageFilter.GaussianBlur(10))
    for camada in (halo, halo, rosto):
        base.alpha_composite(camada)
    base.putalpha(feliz.getchannel("A"))
    return base


def salvar(poses: dict, destino: Path, escala: float = 0.8) -> None:
    limpas = {}
    for nome, im in poses.items():
        a = np.array(im.convert("RGBA"))
        a[..., 3][a[..., 3] < 16] = 0  # tira o "pó" semitransparente em volta
        im = Image.fromarray(a)
        limpas[nome] = im.crop(im.getbbox())
    w = max(i.width for i in limpas.values()) + 20
    h = max(i.height for i in limpas.values()) + 20
    destino.mkdir(parents=True, exist_ok=True)
    for nome, im in limpas.items():
        quadro = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        quadro.paste(im, ((w - im.width) // 2, h - im.height - 10))  # mesma linha do chão
        quadro = quadro.resize((int(w * escala), int(h * escala)), Image.LANCZOS)
        quadro.save(destino / f"companheiro-{nome}.webp", quality=90, method=6)


if __name__ == "__main__":
    referencia, saida = Image.open(sys.argv[1]).convert("RGB"), Path(sys.argv[2])
    poses = recortar(referencia)
    poses["neutro"] = pose_neutra(poses["feliz"])
    salvar(poses, saida)
