/* 健康险 / 意外险：保障责任解读
 *
 * 和年金/寿险完全不同的口径：没有现金价值曲线、没有 IRR，
 * 看的是「什么情况赔、赔多少、多久生效、赔几次」。
 * 所以这里只渲染「保障责任表」和几个关键属性，不出现任何收益率字样。
 */
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isHw = p => !!p && p.mainCategory === "保障型";
  const typeLabel = p => (p.insuranceType === "意外伤害保险" ? "意外型" : "健康型");

  function metaItems(p) {
    const m = p.hwMeta || {};
    const items = [
      ["等待期", m.waitingText || "—"],
      ["给付方式", m.payMode || "—"],
      ["保险期间", m.period || "—"],
      // 一年期意外险没有「续保」概念，检测不到就整行不显示，避免出现误导性的「不续保」
      ...(p.insuranceType === "意外伤害保险" && (!m.renewal || m.renewal === "不续保") ? [] : [["续保", m.renewal || "—"]])
    ];
    if (m.occupation) items.push(["职业限制", m.occupation]);
    if (m.disabilityScale) items.push(["伤残评定", m.disabilityScale]);
    return items;
  }

  function section(product) {
    const cov = product.coverage || [];
    const meta = metaItems(product).map(([k, v]) =>
      `<div class="hw-meta-item"><label>${esc(k)}</label><div>${esc(v)}</div></div>`).join("");
    const rows = cov.map((c, i) => {
      const tags = [];
      if (c.ratio) tags.push(`<span class="hw-tag is-ratio">${esc(c.ratio)}</span>`);
      if (c.times) tags.push(`<span class="hw-tag">${esc(c.times)}</span>`);
      if (c.ends) tags.push(`<span class="hw-tag">赔付后合同终止</span>`);
      return `<tr>
        <td class="hw-cov-idx">${i + 1}</td>
        <td class="hw-cov-name"><strong>${esc(c.name)}</strong>${tags.length ? `<div class="hw-tags">${tags.join("")}</div>` : ""}</td>
        <td class="hw-cov-sum">${esc(c.summary)}</td>
      </tr>`;
    }).join("");
    const note = product.insuranceType === "意外伤害保险"
      ? "意外险按「意外伤害」定义赔付：需同时满足外来的、突发的、非本意的、非疾病的四个条件；伤残按《人身保险伤残评定标准及代码》十级比例给付。"
      : "健康险多数设有等待期（观察期），等待期内确诊通常只退还保费、不承担保险责任；费用补偿型产品需先经社保或其他途径报销后再按约定比例给付。";

    return `
      <section class="detail-section" data-hw-section="${esc(product.id)}">
        <div class="detail-section-heading"><span>03</span><h3>保障责任</h3>${product.hwType ? `<em class="hw-sub">${esc(product.hwType)}</em>` : ""}</div>
        <div class="hw-meta">${meta}</div>
        <div class="hw-table-wrap">
          <table class="hw-table">
            <thead><tr><th>#</th><th>责任</th><th>触发条件与给付约定</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="3" class="hw-empty">说明书中未提取到结构化的责任条目，请查看官方条款。</td></tr>'}</tbody>
          </table>
        </div>
        <p class="yield-footnote">${esc(note)}</p>
        <p class="yield-footnote">责任条目与给付比例取自产品说明书的「保险责任」章节，仅作摘要；具体以保险合同及条款为准。该类产品不适用现金价值与年化收益率分析。</p>
      </section>`;
  }

  // 对比页：保障型产品只比「保障条件」，不比收益
  function compareTable(ids) {
    const list = ids.map(id => (window.PRODUCTS || []).find(p => p.id === id)).filter(Boolean);
    if (!list.length) return "";
    const head = list.map(p => `<th class="cmp-product-head">
        <div class="cmp-pid">${esc(p.id)}</div>
        <div class="cmp-pname">${esc(p.name)}</div>
        <div class="hw-type-badge">${esc(typeLabel(p))} · ${esc(p.subcategory || "")}</div>
      </th>`).join("");
    const row = (label, fn) => `<tr><th class="cmp-label">${esc(label)}</th>${list.map(p => `<td>${esc(fn(p) || "—")}</td>`).join("")}</tr>`;
    const rows = [
      row("保险期间", p => (p.hwMeta || {}).period),
      row("等待期", p => (p.hwMeta || {}).waitingText),
      row("给付方式", p => (p.hwMeta || {}).payMode),
      row("续保", p => (p.hwMeta || {}).renewal),
      row("职业限制", p => (p.hwMeta || {}).occupation),
      row("主要责任", p => (p.coverage || []).slice(0, 3)
        .map(c => String(c.name || "").replace(/^\s*[0-9０-９]+[、.．]\s*/, ""))
        .join("；"))
    ].join("");
    return `<div class="cmp-block">
      <div class="cmp-block-head"><h3>保障条件对比</h3><span>健康险 / 意外险按责任与给付条件比较，不涉及收益率</span></div>
      <div class="cmp-detail-wrap"><table class="cmp-table cmp-hw-table">
        <thead><tr><th class="cmp-label">对比项</th>${head}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </div>`;
  }

  window.HwModule = { isHw, typeLabel, section, compareTable, groupOf: p => (isHw(p) ? "保障型" : "收益型") };
})();
