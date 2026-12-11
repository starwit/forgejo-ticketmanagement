import {Box} from "@mui/material";
import React from "react";

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+)\)|https?:\/\/[^\s)]+|#\d+)/g;

/** Bold, code, links and issue references within one line of text. */
function inline(text, issues, keyPrefix) {
    const out = [];
    let last = 0;
    let m;
    INLINE.lastIndex = 0;
    while ((m = INLINE.exec(text))) {
        if (m.index > last) out.push(text.slice(last, m.index));
        const tok = m[0];
        const key = keyPrefix + "-" + m.index;
        if (tok.startsWith("**")) {
            out.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
        } else if (tok[0] === "`") {
            out.push(<code key={key}>{tok.slice(1, -1)}</code>);
        } else if (tok[0] === "[") {
            out.push(<a key={key} href={m[2]} target="_blank" rel="noopener noreferrer">{tok.slice(1, tok.indexOf("]("))}</a>);
        } else if (tok[0] === "#") {
            const ref = issues?.get(+tok.slice(1));
            out.push(ref ? <span key={key} title={ref.title} style={{fontWeight: 500}}>{tok} {ref.title}</span> : tok);
        } else {
            out.push(<a key={key} href={tok} target="_blank" rel="noopener noreferrer">{tok}</a>);
        }
        last = INLINE.lastIndex;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
}

/**
 * Renders the Markdown subset used in issue descriptions: headings,
 * paragraphs, lists, checklists, code blocks, bold, code and links. Text is
 * never interpreted as HTML.
 */
function MarkdownBody({markdown, issues}) {
    const blocks = [];
    let para = [];
    let list = null;
    let code = null;
    const lines = String(markdown || "").replace(/\r/g, "").split("\n");

    const flushPara = () => {
        if (para.length) {
            const k = "p" + blocks.length;
            blocks.push(<p key={k}>{inline(para.join(" "), issues, k)}</p>);
            para = [];
        }
    };
    const flushList = () => {
        if (list) {
            const k = "l" + blocks.length;
            blocks.push(list.checklist ?
                <ul key={k} className="cl">{list.items}</ul> :
                <ul key={k}>{list.items}</ul>);
            list = null;
        }
    };

    lines.forEach((l, idx) => {
        if (/^\s*```/.test(l)) {
            if (code) {
                blocks.push(<pre key={"c" + idx}>{code.join("\n")}</pre>);
                code = null;
            } else {
                flushPara();
                flushList();
                code = [];
            }
            return;
        }
        if (code) {
            code.push(l);
            return;
        }
        const tl = l.trim();
        if (!tl) {
            flushPara();
            flushList();
            return;
        }
        const hm = tl.match(/^#{1,6}\s+(.*)$/);
        if (hm) {
            flushPara();
            flushList();
            blocks.push(<h5 key={"h" + idx}>{inline(hm[1], issues, "h" + idx)}</h5>);
            return;
        }
        const cm = tl.match(/^[-*+]\s+\[( |x|X)\]\s+(.*)$/);
        const lm = tl.match(/^(?:[-*+]|\d+\.)\s+(.*)$/);
        if (cm || lm) {
            flushPara();
            const isChecklist = !!cm;
            if (list && list.checklist !== isChecklist) flushList();
            if (!list) list = {checklist: isChecklist, items: []};
            const k = "i" + idx;
            list.items.push(cm ?
                <li key={k}>
                    <span aria-label={cm[1] === " " ? "open" : "done"}>{cm[1] === " " ? "☐" : "☑"}</span>
                    <span>{inline(cm[2], issues, k)}</span>
                </li> :
                <li key={k}>{inline(lm[1], issues, k)}</li>);
            return;
        }
        flushList();
        para.push(tl);
    });
    if (code) blocks.push(<pre key="c-end">{code.join("\n")}</pre>);
    flushPara();
    flushList();

    return (
        <Box sx={{
            maxWidth: "75ch", lineHeight: 1.55,
            "& p": {m: "0 0 8px"},
            "& h5": {m: "10px 0 4px", fontSize: 14.5},
            "& ul": {m: "0 0 8px", pl: "20px"},
            "& ul.cl": {listStyle: "none", pl: "2px"},
            "& ul.cl li": {display: "flex", gap: 1},
            "& code": {fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: 12.5, bgcolor: "background.paper",
                border: 1, borderColor: "status.line", borderRadius: "4px", px: 0.5},
            "& pre": {whiteSpace: "pre-wrap", bgcolor: "background.paper", border: 1, borderColor: "status.line",
                p: 1.5, fontSize: 12.5, overflowX: "auto"}
        }}>
            {blocks}
        </Box>
    );
}

export default MarkdownBody;
