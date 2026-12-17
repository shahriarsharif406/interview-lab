"""Headless browser run-through of the demo mode. Usage: python3 tests/e2e.py  (needs playwright + chrome)"""
import sys, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
shots = root / "docs" / "screenshots"; shots.mkdir(parents=True, exist_ok=True)
errors = []

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1280, "height": 900})
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.goto(f"file://{root}/index.html")
    pg.screenshot(path=str(shots / "01-hypotheses.png"))

    # run before locking must be refused
    pg.click("#run"); assert "Lock" in pg.inner_text("#runmsg"), "run allowed before lock"
    pg.click("#lock"); assert "Locked" in pg.inner_text("#lockmsg")
    pg.click("#run"); pg.wait_for_selector("#s4:not([hidden])")
    assert pg.is_disabled("#export"), "export must be disabled before review"
    n_ver = pg.locator("button[data-d=accept]").count()
    n_bad = pg.locator(".f.bad").count()
    print("verified findings:", n_ver, "| unverified:", n_bad)
    assert n_bad == 1, "exactly the injected quote must be unverified"
    pg.screenshot(path=str(shots / "02-review.png"), full_page=False)

    # accept some, reject some, leave one pending -> export stays disabled
    btns = pg.locator("button[data-d=accept]")
    for i in range(n_ver - 1):
        (btns.nth(i) if i % 4 else pg.locator("button[data-d=reject]").nth(i)).click()
    assert pg.is_disabled("#export"), "export must stay disabled with a pending finding"
    pg.locator("button[data-d=accept]").last.click()
    # decide any leftovers
    for _ in range(40):
        left = pg.locator(".f:not(.bad) .btn.sel").count()
        if not pg.is_disabled("#export"): break
        pg.locator(".f:not(.bad):not(:has(.sel)) button[data-d=accept]").first.click()
    assert not pg.is_disabled("#export"), "export should enable after all decisions"
    pg.locator("#s5").scroll_into_view_if_needed(); pg.screenshot(path=str(shots / "03-audit.png"))
    pg.locator("#s6").scroll_into_view_if_needed(); pg.screenshot(path=str(shots / "04-verdicts.png"))
    with pg.expect_download() as d: pg.click("#export")
    path = d.value.path(); md = pathlib.Path(path).read_text()
    assert "twenty euros" not in md.split("## Accepted evidence")[1].split("## Rejected")[0]
    assert "NOT VERIFIED" in md
    print("report bytes:", len(md))
    b.close()

if errors:
    print("BROWSER ERRORS:", errors); sys.exit(1)
print("e2e OK")
