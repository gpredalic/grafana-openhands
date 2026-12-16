"""Entry point: python -m app.server"""
from __future__ import annotations

import uvicorn

from .config import HOST, PORT

if __name__ == "__main__":
    uvicorn.run("app.main:app", host=HOST, port=PORT, log_level="info", access_log=False)
