from app.engine.instructions import steps
from app.engine.weave import weave
from app.engine.yarn import estimate


def preview(p):
    return {"matrix": weave(p)[1].tolist(), "steps": steps(p), "yarn": estimate(p)}
