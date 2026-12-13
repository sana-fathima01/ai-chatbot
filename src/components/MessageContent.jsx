import React from "react";

function Inline({ text }) {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const nodes = [];
  let position = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > position) nodes.push(text.slice(position, match.index));
    const value = match[0];
    if (value.startsWith("**")) nodes.push(<strong key={match.index}>{value.slice(2, -2)}</strong>);
    else if (value.startsWith("`")) nodes.push(<code key={match.index}>{value.slice(1, -1)}</code>);
    else if (value.startsWith("*")) nodes.push(<em key={match.index}>{value.slice(1, -1)}</em>);
    else {
      const link = value.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link && /^https?:\/\//i.test(link[2])) {
        nodes.push(<a key={match.index} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>);
      } else nodes.push(value);
    }
    position = match.index + value.length;
  }
  if (position < text.length) nodes.push(text.slice(position));
  return nodes;
}

function cells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

export default function MessageContent({ text }) {
  const lines = String(text).replace(/\r/g, "").split("\n");
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trimEnd();
    if (!line.trim()) { index++; continue; }

    if (line.startsWith("```")) {
      const codeLines = [];
      index++;
      while (index < lines.length && !lines[index].trim().startsWith("```")) codeLines.push(lines[index++]);
      if (index < lines.length) index++;
      blocks.push(<pre key={index}><code>{codeLines.join("\n")}</code></pre>);
      continue;
    }

    if (line.includes("|") && index + 1 < lines.length && cells(lines[index + 1]).every((cell) => /^:?-{3,}:?$/.test(cell))) {
      const headings = cells(line);
      const rows = [];
      index += 2;
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) rows.push(cells(lines[index++]));
      blocks.push(<div className="table-scroll" key={index}><table><thead><tr>{headings.map((cell, cellIndex) => <th key={cellIndex}><Inline text={cell} /></th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}><Inline text={cell} /></td>)}</tr>)}</tbody></table></div>);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const Tag = `h${heading[1].length}`;
      blocks.push(<Tag key={index}><Inline text={heading[2]} /></Tag>);
      index++;
      continue;
    }

    if (/^[-*_]{3,}$/.test(line.trim())) { blocks.push(<hr key={index++} />); continue; }

    const listMatch = line.match(/^([-*+]|\d+\.)\s+(.+)$/);
    if (listMatch) {
      const ordered = /^\d/.test(listMatch[1]);
      const items = [];
      while (index < lines.length) {
        const item = lines[index].match(/^([-*+]|\d+\.)\s+(.+)$/);
        if (!item || /^\d/.test(item[1]) !== ordered) break;
        items.push(<li key={index}><Inline text={item[2]} /></li>);
        index++;
      }
      blocks.push(ordered ? <ol key={index}>{items}</ol> : <ul key={index}>{items}</ul>);
      continue;
    }

    if (line.startsWith("> ")) {
      blocks.push(<blockquote key={index}><Inline text={line.slice(2)} /></blockquote>);
      index++;
      continue;
    }

    const paragraph = [line.trim()];
    index++;
    while (index < lines.length && lines[index].trim() && !/^(#{1,6}\s|[-*+]\s|\d+\.\s|>|```)/.test(lines[index]) && !lines[index].includes("|")) paragraph.push(lines[index++].trim());
    blocks.push(<p key={index}><Inline text={paragraph.join(" ")} /></p>);
  }

  return <div className="message-content">{blocks}</div>;
}
