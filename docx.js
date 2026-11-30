/*!
 * docx.js —— 极简 .docx 生成器（无第三方依赖）
 * ------------------------------------------------------------------
 * 只做三件事：拼 WordprocessingML、按 STORE 方式打 zip、导出 Blob。
 * 不压缩（store），因此不需要 deflate，体积略大但完全可用。
 */
(function (root) {
  'use strict';

  /* ---------------- 文本 / 转义 ---------------- */
  function xe(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/\t/g, '&#9;');
  }
  /* XML 不允许的控制字符 */
  function clean(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  }

  /* ---------------- CRC32 ---------------- */
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256), c, n, k;
    for (n = 0; n < 256; n++) {
      c = n;
      for (k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(u8) {
    var c = 0xFFFFFFFF, i;
    for (i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  /* ---------------- ZIP（store） ---------------- */
  function u16(v) { return [v & 255, (v >>> 8) & 255]; }
  function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }

  function dosTime(d) {
    return {
      time: ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((d.getSeconds() / 2) & 31),
      date: (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31)
    };
  }

  function zip(files) {
    var enc = new TextEncoder();
    var now = dosTime(new Date());
    var locals = [], centrals = [], offset = 0;

    files.forEach(function (f) {
      var name = enc.encode(f.name);
      var data = f.data || new Uint8Array(0);
      var crc = crc32(data);
      var lh = []
        .concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(now.time), u16(now.date),
          u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      locals.push({ head: new Uint8Array(lh), name: name, data: data });
      var ch = []
        .concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(now.time), u16(now.date),
          u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0),
          u16(0), u16(0), u32(0), u32(offset));
      centrals.push({ head: new Uint8Array(ch), name: name });
      offset += 30 + name.length + data.length;
    });

    var cdirSize = centrals.reduce(function (s, c) { return s + 46 + c.name.length; }, 0);
    var total = offset + cdirSize + 22;
    var out = new Uint8Array(total), p = 0;

    locals.forEach(function (l) {
      out.set(l.head, p); p += l.head.length;
      out.set(l.name, p); p += l.name.length;
      out.set(l.data, p); p += l.data.length;
    });
    centrals.forEach(function (c) {
      out.set(c.head, p); p += c.head.length;
      out.set(c.name, p); p += c.name.length;
    });
    var eocd = []
      .concat(u32(0x06054b50), u16(0), u16(0), u16(centrals.length), u16(centrals.length),
        u32(cdirSize), u32(offset), u16(0));
    out.set(new Uint8Array(eocd), p);
    return out;
  }

  /* ---------------- WordprocessingML 片段 ---------------- */
  var FONT_BODY = '宋体';
  var FONT_HEAD = '黑体';
  var FONT_EN = 'Times New Roman';

  function rPr(o) {
    o = o || {};
    var s = '<w:rPr><w:rFonts w:ascii="' + FONT_EN + '" w:hAnsi="' + FONT_EN + '" w:eastAsia="' +
      (o.font || FONT_BODY) + '"/>';
    if (o.b) s += '<w:b/><w:bCs/>';
    if (o.color) s += '<w:color w:val="' + o.color + '"/>';
    s += '<w:sz w:val="' + (o.sz || 21) + '"/><w:szCs w:val="' + (o.sz || 21) + '"/>';
    return s + '</w:rPr>';
  }

  function run(text, o) {
    var lines = clean(text).split('\n');
    var s = '';
    lines.forEach(function (ln, i) {
      s += '<w:r>' + rPr(o) + (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + xe(ln) + '</w:t></w:r>';
    });
    return s;
  }

  function para(text, o) {
    o = o || {};
    var pPr = '<w:pPr>';
    if (o.keep) pPr += '<w:keepNext/><w:keepLines/>';
    pPr += '<w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after == null ? 60 : o.after) +
      '" w:line="' + (o.line || 300) + '" w:lineRule="auto"/>';
    if (o.indent) pPr += '<w:ind w:firstLine="' + o.indent + '"/>';
    if (o.align) pPr += '<w:jc w:val="' + o.align + '"/>';
    pPr += '</w:pPr>';
    return '<w:p>' + pPr + (text === '' ? '' : run(text, o)) + '</w:p>';
  }

  function cell(text, o) {
    o = o || {};
    var tcPr = '<w:tcPr><w:tcW w:w="' + (o.w || 2000) + '" w:type="dxa"/>';
    if (o.gridSpan) tcPr += '<w:gridSpan w:val="' + o.gridSpan + '"/>';
    if (o.fill) tcPr += '<w:shd w:val="clear" w:color="auto" w:fill="' + o.fill + '"/>';
    tcPr += '<w:vAlign w:val="' + (o.valign || 'center') + '"/></w:tcPr>';
    var body = o.raw != null ? o.raw
      : para(text, { align: o.align || 'left', sz: o.sz || 20, b: o.b, after: 0, line: 260, font: o.font, keep: o.keep });
    return '<w:tc>' + tcPr + body + '</w:tc>';
  }

  function table(rows, widths, opts) {
    opts = opts || {};
    var s = '<w:tbl><w:tblPr><w:tblW w:w="' + widths.reduce(function (a, b) { return a + b; }, 0) +
      '" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>' +
      ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (k) {
        return '<w:' + k + ' w:val="single" w:sz="4" w:space="0" w:color="000000"/>';
      }).join('') + '</w:tblBorders><w:tblCellMar>' +
      '<w:top w:w="30" w:type="dxa"/><w:left w:w="60" w:type="dxa"/>' +
      '<w:bottom w:w="30" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
      '<w:tblGrid>' + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>';
    rows.forEach(function (r) {
      s += '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + r + '</w:tr>';
    });
    return s + '</w:tbl>' + (opts.noGap ? '' : para('', { after: 40, line: 120 }));
  }

  function h(text, o) {
    return para(text, Object.assign({ b: true, sz: 24, font: FONT_HEAD, before: 160, after: 80, line: 300, keep: true }, o || {}));
  }

  /* ---------------- 打包 ---------------- */
  var CONTENT_TYPES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '</Types>';

  var RELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';

  var DOC_RELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>';

  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    '<w:docDefaults><w:rPrDefault><w:rPr>' +
    '<w:rFonts w:ascii="' + FONT_EN + '" w:hAnsi="' + FONT_EN + '" w:eastAsia="' + FONT_BODY + '" w:cs="' + FONT_EN + '"/>' +
    '<w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr></w:rPrDefault>' +
    '<w:pPrDefault><w:pPr><w:spacing w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/>' +
    '<w:pPr><w:spacing w:line="300" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="21"/></w:rPr></w:style>' +
    '</w:styles>';

  /**
   * bodyXml：调用方拼好的 <w:p>/<w:tbl> 序列
   * 返回 Blob（application/vnd.openxmlformats-officedocument.wordprocessingml.document）
   */
  function build(bodyXml) {
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' +
      bodyXml +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" ' +
      'w:header="851" w:footer="992" w:gutter="0"/></w:sectPr>' +
      '</w:body></w:document>';

    var enc = new TextEncoder();
    var files = [
      { name: '[Content_Types].xml', data: enc.encode(CONTENT_TYPES) },
      { name: '_rels/.rels', data: enc.encode(RELS) },
      { name: 'word/_rels/document.xml.rels', data: enc.encode(DOC_RELS) },
      { name: 'word/styles.xml', data: enc.encode(STYLES) },
      { name: 'word/document.xml', data: enc.encode(doc) }
    ];
    return new Blob([zip(files)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  function download(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      a.remove();
    }, 4000);
  }

  root.BeersDocx = { build: build, download: download, para: para, table: table, cell: cell, h: h, para_run: run };
})(window);
