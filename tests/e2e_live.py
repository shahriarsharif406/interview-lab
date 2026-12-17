"""Live-mode flow with network mocked: Gemini returns 429 -> falls back to Groq, which returns one real and one invented quote."""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page()
    pg.on("pageerror", lambda e: errors.append(str(e)))
    calls = {"gemini": 0, "groq": 0}
    def gem(route):
        calls["gemini"] += 1; route.fulfill(status=429, body="quota")
    def groq(route):
        calls["groq"] += 1
        content = json.dumps([{"hypothesis":"H1","stance":"supports","quote":"maybe two or three times a month"},
                              {"hypothesis":"H3","stance":"supports","quote":"I would happily pay fifty euros every month"}])
        route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin":"*"},
                      body=json.dumps({"choices":[{"message":{"content":content}}],"usage":{"total_tokens":321}}))
    pg.route("**/generativelanguage.googleapis.com/**", gem)
    pg.route("**/api.groq.com/**", groq)
    pg.goto(f"file://{root}/index.html")
    pg.click("#lock"); pg.check("input[value=live]")
    pg.fill("#gKey", "fake-g"); pg.fill("#qKey", "fake-q")
    pg.click("#run"); pg.wait_for_selector("#s4:not([hidden])", timeout=20000)
    pg.wait_for_function("document.querySelector('#runmsg').innerText.startsWith('Done')")
    st = pg.evaluate("window.__state.usage")
    print("usage:", st, "| calls:", calls)
    assert calls["gemini"] == 5 and calls["groq"] == 5, calls          # fallback used for each of 5 transcripts
    assert st["calls"] == 10 and st["tokens"] == 5 * 321 and st["models"] == ["groq:openai/gpt-oss-20b"]
    assert pg.locator(".f.bad").count() == 9   # T1: invented quote only; T2-T5: both quotes (the real T1 quote is absent there + the invented one)
    b.close()
if errors: print("ERRORS", errors); sys.exit(1)
print("e2e live OK")
