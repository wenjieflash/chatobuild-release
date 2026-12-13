/**
 * 极简 YAML 子集解析器：只支持本块清单用到的结构
 * （块映射、序列、流式数组、双/单引号字符串、注释、行内注释）。
 *
 * 为什么自己写：块自检必须零依赖才能独立安装（开源闸门要求）。
 * 为防「解析器本身说谎」，check-block.mjs 会先断言解析结果的关键字段存在。
 */
export function parse(text) {
  const lines = text.split("\n").map((l) => l.replace(/\s+$/, "")).filter((l) => l && !l.trimStart().startsWith("#"));
  let i = 0;
  // 标量类型化：null / true / false / number；引号内一律保持字符串
  const scalar = (raw) => {
    const s = raw.trim();
    // 引号值可能带行尾注释：先按引号配对取值，再交给下面的裸值处理
    if (s.startsWith('"') || s.startsWith("'")) {
      const q = s[0];
      const end = s.indexOf(q, 1);
      if (end > 0) return s.slice(1, end);
    }
    const bare = s.replace(/\s+#.*$/, "").trim();
    if (bare === "" || bare === "~" || bare === "null" || bare === "Null" || bare === "NULL") return null;
    if (bare === "true" || bare === "True" || bare === "TRUE") return true;
    if (bare === "false" || bare === "False" || bare === "FALSE") return false;
    if (/^-?\d+$/.test(bare)) return Number(bare);
    if (/^-?\d+\.\d+$/.test(bare)) return Number(bare);
    return bare;
  };
  const unquote = (s) => scalar(s);
  // 递归解析 flow 结构：{k: v, k2: [a, b]} / [a, {b: c}] / 标量
  const parseFlow = (src) => {
    let i = 0;
    const skipSep = () => { while (i < src.length && /[\s,]/.test(src[i])) i++; };
    const quoted = (q) => { i++; let out = ""; while (i < src.length && src[i] !== q) out += src[i++]; i++; return out; };
    const bare = () => { let out = ""; while (i < src.length && !/[,\]}]/.test(src[i])) out += src[i++]; return scalar(out); };
    const arr = () => { i++; const out = []; skipSep(); if (src[i] === "]") { i++; return out; } while (i < src.length) { out.push(value()); skipSep(); if (src[i] === "]") { i++; break; } if (src[i] === ",") i++; } return out; };
    const obj = () => { i++; const out = {}; skipSep(); if (src[i] === "}") { i++; return out; } while (i < src.length) { skipSep(); let k = ""; while (i < src.length && !/[:}]/.test(src[i])) k += src[i++]; k = k.trim().replace(/^["']|["']$/g, ""); if (src[i] === ":") i++; out[k] = value(); skipSep(); if (src[i] === "}") { i++; break; } if (src[i] === ",") i++; } return out; };
    const value = () => {
      skipSep();
      const c = src[i];
      if (c === "{") return obj();
      if (c === "[") return arr();
      if (c === '"' || c === "'") return quoted(c);
      return bare();
    };
    return value();
  };
  function parseBlock(indent) {
    const first = lines[i];
    if (first === undefined) return null;
    if (first.trimStart().startsWith("- ")) {
      const arr = [];
      while (i < lines.length && lines[i].startsWith(" ".repeat(indent)) && lines[i].trimStart().startsWith("- ")) {
        const rest = lines[i].slice(indent + 2);
        if (/^[\w-]+:/.test(rest)) {
          lines[i] = " ".repeat(indent + 2) + rest;
          arr.push(parseBlock(indent + 2));
        } else if (/^[>|][-+]?\s*$/.test(rest.trim())) {
          // 列表项里的块标量（- >- / - |）：此前未处理，会把 ">-" 当字符串、
          // 并把后续缩进行静默丢弃，导致整个文档后半段消失（2026-12-13 修）
          const kind = rest.trim()[0];
          i++;
          const buf = [];
          while (i < lines.length) {
            const ind = lines[i].search(/\S/);
            if (ind <= indent) break;
            buf.push(lines[i].trim());
            i++;
          }
          arr.push(kind === ">" ? buf.join(" ") : buf.join("\n"));
        } else if (rest.trimStart().startsWith("{") || rest.trimStart().startsWith("[")) {
          arr.push(parseFlow(rest));
          i++;
        } else {
          arr.push(unquote(rest));
          i++;
        }
      }
      return arr;
    }
    const obj = {};
    while (i < lines.length && lines[i].startsWith(" ".repeat(indent)) && !lines[i].trimStart().startsWith("- ")) {
      const line = lines[i];
      const m = /^([\w-]+):\s*(.*)$/.exec(line.trim());
      if (!m) { i++; continue; }
      const [, key, rawValRaw] = m;
      // 键后只有注释 → 视为空值（后续是块），否则 "# 说明" 会被当成字符串值
      const rawVal = rawValRaw.trim().startsWith("#") ? "" : rawValRaw;
      i++;
      // 块标量：> / >- / | / |- （折叠 / 字面）
      if (/^[>|][-+]?$/.test(rawVal.trim())) {
        const kind = rawVal.trim()[0];
        const buf = [];
        while (i < lines.length) {
          const ln = lines[i];
          const ind = ln.search(/\S/);
          if (ind <= indent) break;
          buf.push(ln.trim());
          i++;
        }
        obj[key] = kind === ">" ? buf.join(" ") : buf.join("\n");
        continue;
      }
      if (rawVal.trim() === "") {
        const next = lines[i];
        if (next !== undefined && next.startsWith(" ".repeat(indent + 2))) obj[key] = parseBlock(indent + 2);
        else obj[key] = null;
      } else if (/^[\[{]/.test(rawVal.trim())) {
        obj[key] = parseFlow(rawVal);
      } else {
        obj[key] = unquote(rawVal);
      }
    }
    return obj;
  }
  const result = parseBlock(0);
  return result ?? {};
}
