from html import escape
from io import BytesIO

import qrcode


def render(base, slug, fmt):
    code = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_H, border=4, box_size=32
    )
    code.add_data(base.rstrip("/") + "/p/" + slug)
    grid = code.get_matrix()
    if fmt == "png":
        buf = BytesIO()
        code.make_image(fill_color="#2A2522", back_color="#FAF6EE").save(
            buf, format="PNG"
        )
        return buf.getvalue()
    path = "".join(
        f"M{x} {y}h1v1h-1z"
        for y, row in enumerate(grid)
        for x, on in enumerate(row)
        if on
    )
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {len(grid)} {len(grid)}"><rect width="100%" height="100%" fill="#FAF6EE"/><path fill="#2A2522" d="{path}"/></svg>'


def label(pid, name, maker):
    return f'<meta charset="utf-8"><style>article{{text-align:center;font:16pt serif}}img{{width:60mm}}@media print{{button{{display:none}}}}</style><article>{escape(name)}<br><img src="/api/products/{pid}/qr.svg"><br>{escape(maker)}</article><button onclick="print()">Print</button>'
