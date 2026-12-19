import unittest
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


PAGE = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
SOURCE = "https://github.com/MrMarquito/"
DEMO = "https://mrmarquito.github.io/"
PROJECTS = {
    "TruthScore": [DEMO + "Capstone-2-TruthScore/"],
    "Pacioli": [SOURCE + "Pacioli"],
    "EntropyShield": [SOURCE + "entropyshield"],
    "Socket FTP Protocol Client": [SOURCE + "CNT-Project-1"],
    "StockFW": [DEMO + "StockFw/", SOURCE + "StockFw"],
    "SchemaFlow Studio": [DEMO + "SchemaFlow/", SOURCE + "SchemaFlow"],
    "Degree Bottleneck": [DEMO + "degree-bottleneck/", SOURCE + "degree-bottleneck"],
    "Culinary Engine": [SOURCE + "recipe-app"],
}


class MotionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        playwright = sync_playwright().start()
        cls.addClassCleanup(playwright.stop)
        cls.browser = playwright.chromium.launch(channel="chrome")
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.page = self.browser.new_page(viewport={"width": 1440, "height": 1600})
        self.addCleanup(self.page.close)
        self.page.set_default_timeout(5000)
        self.page.route("http**://**", lambda route: route.abort())
        self.page.goto(PAGE)
        self.hero = self.page.locator("#signal")
        self.toggle = self.page.locator("#motion-toggle")

    def test_only_hero_has_motion(self):
        self.assertEqual(self.page.locator("video").count(), 1)
        expect(self.hero).to_be_visible()
        expect(self.page.locator(".featured details")).to_have_count(0)
        expect(self.page.locator(".featured .card-actions a")).to_have_text(["Demo", "Source"])
        headline = self.page.locator("h1").bounding_box()
        self.assertGreater(self.hero.bounding_box()["x"], headline["x"] + headline["width"] / 2)

    def playing(self):
        self.page.wait_for_function(
            "v => !v.paused && v.currentTime > 0", arg=self.hero.element_handle()
        )

    def test_hero_visibility(self):
        self.playing()
        self.page.evaluate("window.scrollTo({top: document.body.scrollHeight, behavior:'instant'})")
        expect(self.hero).to_have_js_property("paused", True)
        self.page.evaluate("window.scrollTo({top: 0, behavior:'instant'})")
        self.playing()

    def test_background_preference(self):
        self.playing()
        self.toggle.click()
        expect(self.hero).to_have_js_property("paused", True)
        # Headless Chrome keeps background tabs visible. Only simulate the visibility input.
        self.page.evaluate("""() => {
            Object.defineProperty(document, 'hidden', {value: true, configurable: true});
            document.dispatchEvent(new Event('visibilitychange'));
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        expect(self.toggle).to_have_text("Play background")
        expect(self.hero).to_have_js_property("paused", True)
        self.toggle.click()
        self.playing()

    def test_reduced_motion(self):
        self.playing()
        self.page.emulate_media(reduced_motion="reduce")
        expect(self.toggle).to_have_text("Play background")
        expect(self.hero).to_have_js_property("paused", True)
        self.page.emulate_media(reduced_motion="no-preference")
        self.playing()

    def check_projects(self, page):
        cards = page.locator(".project-card:visible")
        expect(cards.locator(".card-title")).to_have_text(list(PROJECTS))
        for card, targets in zip(cards.all(), PROJECTS.values()):
            links = card.locator("a:visible")
            self.assertEqual([link.get_attribute("href") for link in links.all()], targets)
            for link in links.all():
                link.click(trial=True)

    def test_static_modes(self):
        for mode, options in [
            ("reduced", {"reduced_motion": "reduce"}),
            ("save-data", {}),
            ("no-js", {"java_script_enabled": False}),
            ("unsupported", {}),
            ("no-observer", {}),
        ]:
            with self.subTest(mode=mode), self.browser.new_context(**options) as context:
                page = context.new_page()
                page.set_default_timeout(5000)
                page.route("http**://**", lambda route: route.abort())
                requests, errors = [], []
                page.on("request", lambda request: requests.append(request.url))
                page.on("pageerror", lambda error: errors.append(str(error)))
                if mode == "save-data":
                    page.add_init_script("Object.defineProperty(navigator.connection, 'saveData', {value:true})")
                elif mode == "unsupported":
                    page.add_init_script("HTMLMediaElement.prototype.canPlayType = () => ''")
                elif mode == "no-observer":
                    page.add_init_script("delete window.IntersectionObserver")
                page.goto(PAGE)
                self.check_projects(page)
                self.assertEqual(errors, [])
                self.assertEqual([url for url in requests if url.endswith(".mp4")], [])
                if mode in ("reduced", "save-data"):
                    page.get_by_role("button", name="Play background").click()
                    expect(page.locator("#signal")).to_have_js_property("paused", False)
                else:
                    expect(page.locator("#motion-toggle")).to_be_hidden()
                if mode != "no-js":
                    page.locator('[data-filter="ai"]').click()
                    expect(page.locator(".project-card:visible")).to_have_count(2)

    def check_heights(self, selector):
        short = self.page.locator(selector).evaluate_all("""els => els
            .filter(el => el.getBoundingClientRect().height < 44)
            .map(el => [el.id || el.className || el.tagName, el.getBoundingClientRect().height])""")
        self.assertEqual(short, [])

    def test_layout_and_keyboard(self):
        page = self.page
        page.emulate_media(reduced_motion="reduce")
        # 640 x 450 CSS pixels models 1280 x 900 at 200% zoom.
        for width in (320, 390, 768, 820, 1100, 1440, 640):
            with self.subTest(width=width):
                page.set_viewport_size({"width": width, "height": 450 if width == 640 else 900})
                page.reload()
                page.keyboard.press("Tab")
                expect(self.toggle).to_be_focused()
                expect(self.toggle).to_have_css("outline-style", "solid")
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), width)
                self.check_heights("button:visible, summary:visible, a:visible")

    def test_existing_actions(self):
        page = self.page
        self.check_projects(page)
        expect(page.get_by_text("J.P. Morgan | FIU Capstone", exact=True)).to_be_visible()
        for category, count in (("systems", 2), ("ai", 2), ("apps", 4), ("all", 8)):
            chip = page.locator(f'[data-filter="{category}"]')
            chip.press("Enter")
            expect(chip).to_have_attribute("aria-pressed", "true")
            expect(page.locator(".project-card:visible")).to_have_count(count)
            if category != "all":
                expect(page.locator(f'[data-category="{category}"]:visible')).to_have_count(count)
        audio = page.locator("#audio-toggle-btn")
        for state in ("On", "Off"):
            audio.press("Enter")
            expect(page.locator("#audio-status")).to_have_text(state)
        opener = page.locator("#open-testbench-btn")
        opener.press("Enter")
        connect = page.locator("#ftp-connect")
        expect(connect).to_be_focused()
        connect.press("Enter")
        file = page.locator("#ftp-file")
        expect(file).to_be_focused()
        file.select_option("notes.txt")
        page.locator("#ftp-download").press("Enter")
        expect(page.locator("#ftp-status")).to_contain_text("Simulated download complete: notes.txt")
        restart = page.locator("#ftp-restart")
        expect(restart).to_be_focused()
        with self.subTest(dialog="controls"):
            self.check_heights("dialog button:visible, dialog select, dialog summary")
        restart.press("Enter")
        expect(connect).to_be_focused()
        expect(file).to_be_disabled()
        expect(file).to_have_value("")
        expect(restart).to_be_hidden()
        page.keyboard.press("Escape")
        expect(opener).to_be_focused()
