"""
BeautifulSoup-based content extractor.
Cleans raw HTML and extracts structured sections.
"""
import re
from bs4 import BeautifulSoup
from dataclasses import dataclass


@dataclass
class ExtractedContent:
    title: str
    description: str
    sections: list[dict]
    clean_text: str
    word_count: int


def extract_from_html(html: str, base_url: str = "") -> ExtractedContent:
    """Parse raw HTML and return structured content."""
    soup = BeautifulSoup(html, "html.parser")


    # Remove noise
    for tag in soup(["script", "style", "noscript", "iframe", "svg",
                     "nav", "footer", "aside", "header", "form", "button"]):
        tag.decompose()

    title = _extract_title(soup)
    description = _extract_meta(soup, "description") or _extract_meta(soup, "og:description")

    # Extract sections by headings
    sections = []
    current_section = {"heading": "Introduction", "content": ""}

    for element in soup.find_all(["h1", "h2", "h3", "p", "li", "ul", "ol"]):
        tag = element.name
        text = element.get_text(" ", strip=True)
        if not text or len(text) < 3:
            continue

        if tag in ("h1", "h2", "h3"):
            if current_section["content"].strip():
                sections.append(current_section)
            current_section = {"heading": text, "content": ""}
        else:
            current_section["content"] += text + " "

    if current_section["content"].strip():
        sections.append(current_section)

    # Full clean text
    clean_text = soup.get_text(" ", strip=True)
    clean_text = re.sub(r'\s+', ' ', clean_text).strip()

    return ExtractedContent(
        title=title,
        description=description or "",
        sections=sections[:20],
        clean_text=clean_text[:10_000],
        word_count=len(clean_text.split()),
    )


def extract_from_text(raw_text: str) -> str:
    """Minimal cleaning for already-extracted text."""
    text = re.sub(r'\n{3,}', '\n\n', raw_text)
    text = re.sub(r'[ \t]+', ' ', text)
    return text.strip()[:8000]


def _extract_title(soup: BeautifulSoup) -> str:
    og_title = soup.find("meta", property="og:title")
    if og_title:
        return og_title.get("content", "").strip()
    title_tag = soup.find("title")
    if title_tag:
        return title_tag.get_text(strip=True)
    h1 = soup.find("h1")
    if h1:
        return h1.get_text(strip=True)
    return ""


def _extract_meta(soup: BeautifulSoup, name: str) -> str:
    tag = soup.find("meta", attrs={"name": name}) or soup.find("meta", attrs={"property": name})
    if tag:
        return tag.get("content", "").strip()
    return ""
