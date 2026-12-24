"""Export review documents from the landscape workspace. Requires markdown-it-py."""

from __future__ import annotations

import argparse
from html import escape
from pathlib import Path
import re
from urllib.parse import unquote

from markdown_it import MarkdownIt

from project_pages import render_page

ROOT = Path(__file__).resolve().parents[1]
DESTINATION = ROOT / "projects" / "landscape" / "v1.0"
FRUIT = "玩法方案/水果切切乐-单人/"
PRD = "PRD-公园横屏MVP.md"
CASE_ID = re.compile(r"(?:HP|UI|CT|TR|VD|FR|RP|SV|ID|AD|EV)-[0-9]{2}(?=\s|$)")
DOCUMENTS = {
    PRD: "requirements-brief.html",
    "公园横屏-v1.0-测试用例.md": "test-cases.html",
    "管理后台需求-v1.0.md": "admin-requirements.html",
    FRUIT + "方案.md": "fruit-rules.html",
}
PUBLISHED_LINKS = {
    **DOCUMENTS,
    PRD: "requirements.html",
    "公园横屏-交互原型-v1.0.html": "index.html",
    "管理后台-评审原型-v1.0.html": "admin.html",
    "埋点需求-v1.0.md": "tracking.html",
    "埋点需求-v1.0.html": "tracking.html",
    "项目背景.md": "../#background",
    "体能一期筛选.md": "fitness-scope.md",
    "需求池/体能动作.md": "fitness-scope.md",
    "设计参考/首页设计定稿.png": "home-design.jpg",
    FRUIT + "index.html": "fruit-rules.html",
}
WORKSPACE_REFERENCES = {
    "../../../产品基线/竖屏/v1.0/2026-10-15/基线说明.md",
    "规则配置.json",
    "素材清单.csv",
    "设计交付说明.md",
}


def public_tokens(tokens):
    for token in tokens:
        if token.type == "inline":
            open_links = []
            for inline in token.children:
                if inline.type == "link_open":
                    path, separator, anchor = unquote(inline.attrGet("href")).partition("#")
                    # Section links still reference the original brief's heading IDs.
                    published = DOCUMENTS[PRD] if path == PRD and anchor else PUBLISHED_LINKS.get(path)
                    if published:
                        inline.attrSet("href", published + separator + anchor)
                    elif path in WORKSPACE_REFERENCES:
                        inline.tag = "span"
                        inline.attrs.pop("href")
                        inline.attrSet("title", "工作区参照")
                    else:
                        raise ValueError(f"Unmapped link: {path}")
                    open_links.append(inline.tag)
                elif inline.type == "link_close":
                    inline.tag = open_links.pop()
    return tokens


def render_document(source: str) -> str:
    if re.search(r"file://|/(?:Users|private|tmp)/|gh[pousr]_[A-Za-z0-9]{20,}", source):
        raise ValueError("The review document contains a local path or credential")
    parser = MarkdownIt("commonmark", {"html": False}).enable("table")
    env = {}
    tokens = public_tokens(parser.parse(source, env))
    headings = []
    identifiers = set()
    title = ""
    case_table = False
    for index, token in enumerate(tokens):
        if token.type == "tr_open":
            # Only the first column of a 用例 table defines IDs. Other tables cite them.
            first_cell, label = tokens[index + 1:index + 3]
            if first_cell.type == "th_open":
                case_table = label.content == "用例"
            elif case_table and (match := CASE_ID.match(label.content)):
                identifier = match.group()
                if identifier in identifiers:
                    raise ValueError(f"Duplicate test case ID: {identifier}")
                identifiers.add(identifier)
                token.attrSet("id", identifier)
            continue
        if token.type != "heading_open":
            continue
        label = tokens[index + 1].content
        if token.tag == "h1":
            title = label
        slug = re.sub(r"[^\w\s-]", "", label).strip().lower()
        slug = re.sub(r"\s+", "-", slug)
        identifier = slug
        suffix = 2
        while identifier in identifiers:
            identifier = f"{slug}-{suffix}"
            suffix += 1
        identifiers.add(identifier)
        token.attrSet("id", identifier)
        if token.tag == "h2":
            headings.append(f'<a href="#{escape(identifier)}">{escape(label)}</a>')
    body = parser.renderer.render(tokens, parser.options, env)
    body = body.replace("<table>", '<div class="table-scroll"><table>').replace("</table>", "</table></div>")
    contents = "".join(headings)
    return render_page(title, f"""<div class="site-document-layout">
<article class="site-release site-document">{body}</article>
<aside class="site-release site-document-toc"><h2>目录</h2><nav aria-label="文档目录">{contents}</nav></aside>
</div>""")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, required=True)
    args = parser.parse_args()
    for source, output in DOCUMENTS.items():
        document = (args.source_dir / source).read_text(encoding="utf-8")
        (DESTINATION / output).write_text(render_document(document), encoding="utf-8")


if __name__ == "__main__":
    main()
