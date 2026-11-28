#!/usr/bin/env python3
"""Build and deploy origin/main on the Mac mini without changing the checkout."""

import argparse
import fcntl
import json
import os
from pathlib import Path
import shutil
import subprocess
import tarfile
import tempfile
import time
import urllib.error
import urllib.request

CHECKOUT = Path(__file__).resolve().parents[1]
STATE_DIR = Path.home() / ".local/state/mivy-deploy"
RELEASES = STATE_DIR / "releases"
STATE = STATE_DIR / "state.json"
PM2 = "/opt/homebrew/lib/node_modules/pm2/bin/pm2"
APPS = "mivy-api,mivy-web"
ENV = {
    **os.environ,
    "GIT_TERMINAL_PROMPT": "0",
    "GIT_SSH_COMMAND": "ssh -o BatchMode=yes -o ConnectTimeout=15",
    "NEXT_TELEMETRY_DISABLED": "1",
    "PIP_DISABLE_PIP_VERSION_CHECK": "1",
}


def run(*args, cwd=CHECKOUT, capture=False, check=True):
    return subprocess.run(
        args, cwd=cwd, env=ENV, check=check, text=True,
        stdout=subprocess.PIPE if capture else None,
    )


def save_state(state):
    temporary = STATE.with_suffix(".tmp")
    temporary.write_text(json.dumps(state) + "\n")
    temporary.replace(STATE)


def build(revision, release):
    with tempfile.TemporaryFile() as archive:
        subprocess.run(
            ["git", "archive", revision, "web", "back-end", "ecosystem.config.js"],
            cwd=CHECKOUT, env=ENV, stdout=archive, check=True,
        )
        archive.seek(0)
        with tarfile.open(fileobj=archive) as contents:
            contents.extractall(release, filter="data")

    web = release / "web"
    backend = release / "back-end"
    for relative in ("web/.env.local", "back-end/.env"):
        source = CHECKOUT / relative
        if not source.is_file():
            raise RuntimeError(f"Missing deployment configuration: {source}")
        (release / relative).symlink_to(source)

    python = backend / ".venv/bin/python"
    run("/opt/homebrew/bin/python3.12", "-m", "venv", backend / ".venv")
    run(python, "-m", "pip", "install", ".", cwd=backend)
    run(python, "-m", "pip", "check", cwd=backend)
    if (web / "package-lock.json").is_file():
        run("npm", "ci", cwd=web)
    else:
        run("npm", "install", "--no-package-lock", cwd=web)
    run("npm", "run", "build", cwd=web)

    with tempfile.TemporaryDirectory(prefix="smoke-", dir=STATE_DIR) as scratch:
        subprocess.run(
            [python, "-c", """
from fastapi.testclient import TestClient
from app.main import app
with TestClient(app) as client:
    assert client.get('/health').json()['status'] == 'ok'
"""],
            cwd=backend, check=True, env={
                **ENV, "APP_ENV": "production", "COOKIE_SECURE": "true",
                "DATABASE_URL": "sqlite+aiosqlite:///" + scratch + "/smoke.db",
                **{key: scratch + "/" + path for key, path in {
                    "UPLOAD_DIR": "uploads", "OUTPUT_DIR": "outputs", "PRINT_DIR": "orders",
                }.items()},
                "TELEGRAM_BOT_TOKEN": "",
            },
        )

    # Resolve settings against the original production checkout so relative paths
    # and SQLite journal files stay with the same persistent data across releases.
    shared = run(
        python, "-c", """
import json
from app.core.config import get_settings
from sqlalchemy.engine import make_url
from pathlib import Path
settings = get_settings()
db = make_url(settings.database_url)
if db.get_backend_name() == 'sqlite' and db.database not in (None, ':memory:'):
    db = db.set(database=str(Path(db.database).resolve()))
print(json.dumps({
    'DATABASE_URL': db.render_as_string(hide_password=False),
    **{name.upper(): str(getattr(settings, name).resolve()) for name in
       ('upload_dir', 'output_dir', 'print_dir', 'product_cache_dir',
        'product_python', 'product_model_home')},
}))
""",
        cwd=CHECKOUT / "back-end", capture=True,
    ).stdout
    wrapper = release / "runtime.config.js"
    wrapper.write_text(
        "const config = require('./ecosystem.config.js');\n"
        "const api = config.apps.find(app => app.name === 'mivy-api');\n"
        f"Object.assign(api.env, {shared.strip()});\n"
        "module.exports = config;\n",
    )
    return wrapper


def healthy():
    endpoints = (
        ("http://127.0.0.1:8019/health", 200),
        ("http://127.0.0.1:3009/", 200),
        ("http://127.0.0.1:3009/v1/admin/print-orders", 401),
    )
    for _ in range(30):
        for url, expected in endpoints:
            try:
                with urllib.request.urlopen(url, timeout=2) as response:
                    code = response.status
            except urllib.error.HTTPError as error:
                code = error.code
            except (OSError, urllib.error.URLError):
                break
            if code != expected:
                break
        else:
            return
        time.sleep(1)
    raise RuntimeError("API, web or API proxy failed the production health check")


def activate(config):
    for app in APPS.split(","):
        run(PM2, "delete", app, check=False)
    run(PM2, "start", config, "--only", APPS)
    healthy()
    run(PM2, "save", "--force")


def deploy(redeploy):
    state = json.loads(STATE.read_text()) if STATE.exists() else {
        "revision": run("git", "rev-parse", "HEAD", capture=True).stdout.strip(),
        "config": str(CHECKOUT / "ecosystem.config.js"),
    }
    if not STATE.exists():
        save_state(state)
    if state.get("pending"):
        print("Recovering interrupted deployment", flush=True)
        activate(state["config"])
        state.pop("pending")
        save_state(state)

    run("git", "fetch", "--no-tags", "origin", "refs/heads/main")
    revision = run("git", "rev-parse", "FETCH_HEAD", capture=True).stdout.strip()
    if revision == state["revision"] and not redeploy:
        print(f"Already deployed: {revision[:12]}", flush=True)
        return

    release = Path(tempfile.mkdtemp(prefix=revision[:12] + "-", dir=RELEASES))
    print(f"Building {revision} in {release}", flush=True)
    try:
        config = build(revision, release)
        save_state({**state, "pending": str(config)})
        try:
            activate(config)
        except BaseException:
            print("Deployment failed; restoring previous release", flush=True)
            activate(state["config"])
            save_state(state)
            raise
        save_state({"revision": revision, "config": str(config)})
    finally:
        persisted = json.loads(STATE.read_text()) if STATE.exists() else {}
        if str(release) not in {str(Path(path).parent) for path in (
            persisted.get("config", ""), persisted.get("pending", ""),
        )}:
            shutil.rmtree(release)

    keep = {release, Path(state["config"]).parent}
    for old in RELEASES.iterdir():
        if old not in keep and old.is_dir() and not old.is_symlink():
            shutil.rmtree(old)
    print(f"Deployed {revision}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--redeploy", action="store_true", help="Rebuild even if main is already deployed")
    options = parser.parse_args()
    os.umask(0o077)
    RELEASES.mkdir(parents=True, exist_ok=True)
    with (STATE_DIR / "deploy.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("Deployment already running")
        else:
            deploy(options.redeploy)
