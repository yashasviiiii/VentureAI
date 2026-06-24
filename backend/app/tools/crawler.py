"""
Playwright-based async web crawler.
Visits a URL, extracts page content, meta tags, and navigation structure.
"""
import asyncio
import re
from dataclasses import dataclass
from typing import Optional
from playwright.async_api import async_playwright, TimeoutError as PWTimeout


@dataclass
class CrawlResult:
    url: str
    title: str
    description: str
    main_text: str
    headings: list[str]
    nav_links: list[str]
    success: bool
    error: Optional[str] = None


async def crawl_url(url: str, timeout_ms: int = 30_000) -> CrawlResult:
    """Crawl a URL and extract structured content using Playwright."""
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            context = await browser.new_context(
                user_agent=(
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) "
                    "Chrome/120.0.0.0 Safari/537.36"
                )
            )
            page = await context.new_page()

            await page.goto(url, wait_until="domcontentloaded", timeout=timeout_ms)
            await page.wait_for_timeout(2000)  # let JS render

            # Extract metadata
            title = await page.title()

            description = await page.evaluate("""
                () => {
                    const meta = document.querySelector('meta[name="description"]') ||
                                 document.querySelector('meta[property="og:description"]');
                    return meta ? meta.getAttribute('content') : '';
                }
            """)

            # Extract headings
            headings = await page.evaluate("""
                () => Array.from(document.querySelectorAll('h1, h2, h3'))
                           .map(h => h.innerText.trim())
                           .filter(t => t.length > 0)
                           .slice(0, 20)
            """)

            # Extract nav links
            nav_links = await page.evaluate("""
                () => Array.from(document.querySelectorAll('nav a, header a'))
                           .map(a => a.innerText.trim())
                           .filter(t => t.length > 0 && t.length < 50)
                           .slice(0, 15)
            """)

            # Extract main body text
            main_text = await page.evaluate("""
                () => {
                    const selectors = ['main', 'article', '[role="main"]', '.content', '#content', 'body'];
                    for (const sel of selectors) {
                        const el = document.querySelector(sel);
                        if (el) {
                            const clone = el.cloneNode(true);
                            clone.querySelectorAll('script, style, nav, header, footer, aside').forEach(e => e.remove());
                            return clone.innerText.trim().substring(0, 8000);
                        }
                    }
                    return document.body.innerText.trim().substring(0, 8000);
                }
            """)

            await browser.close()
            return CrawlResult(
                url=url,
                title=title or "",
                description=description or "",
                main_text=_clean_text(main_text or ""),
                headings=headings or [],
                nav_links=nav_links or [],
                success=True,
            )

        except PWTimeout:
            await browser.close()
            return CrawlResult(url=url, title="", description="", main_text="",
                               headings=[], nav_links=[], success=False,
                               error="Page load timed out")
        except Exception as e:
            await browser.close()
            return CrawlResult(url=url, title="", description="", main_text="",
                               headings=[], nav_links=[], success=False,
                               error=str(e))


def _clean_text(text: str) -> str:
    """Remove excessive whitespace and clean text."""
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r' {2,}', ' ', text)
    return text.strip()
