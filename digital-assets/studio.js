const Studio = (() => {
  const glyphs = {"导航布局":"panel","面板切换":"panel","检索输入":"type","智能体会话":"type","内容编辑":"type","数据表格":"grid","日历看板":"grid","文件浏览":"panel","手势交互":"path","状态反馈":"path","交互控件":"track","流程画布":"path","文字动效":"type","视频剪辑":"grid","数据演出":"grid","图形标注":"type","滚动叙事":"track","界面转场":"panel","页面转场":"panel","加载循环":"track","图形变形":"path","实时画面":"track"};
  const collections = [['UI 设计','ui'], ['动效参考库','motion'], ['UI2V 动效','motion']];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function shelves(node, assets, visible) {
    node.hidden = !visible || !assets.length;
    if (node.hidden) return;
    const art = ['collection-ui','collection-motion','collection-ui2v'];
    node.innerHTML = '<h2>专题集合</h2><div class="collection-grid">'+collections.map(([name,style],i) => {
      const count=assets.filter(a=>style==='ui'?a.category==='UI':a.collection===name).length;
      if(!count)return '';
      return `<button class="collection-tile" ${style==='ui'?'data-cat="UI"':`data-collection="${name}"`}><img src="art/${art[i]}.webp" width="640" height="280" alt=""><span class="tile-caption"><strong>${name}</strong><small>${count.toLocaleString('zh-CN')} 项资源</small></span></button>`;
    }).join('')+'</div>';
  }
  function facets(node, assets, collection, facet) {
    node.hidden = !collections.some(([name]) => name === collection);
    if (node.hidden) return;
    const choices = ['',...new Set(assets.filter(a => a.collection === collection).map(a => a.tags?.[0]).filter(Boolean))];
    node.innerHTML = choices.map(name => `<button data-facet="${escape(name)}" aria-pressed="${name === facet}">${escape(name || '全部用途')}</button>`).join('');
  }
  function specimen(asset) {
    const name = asset.tags?.[0] || '';
    const tone = [...name].reduce((n,c) => n + c.codePointAt(0), 0) % 6;
    return `<span class="specimen" data-tone="${tone}" aria-hidden="true"><span class="glyph ${glyphs[name] || 'panel'}"><i></i><i></i><i></i></span></span>`;
  }
  function detail(node, asset) {
    const box = document.createElement('div');
    box.className = 'guide-detail';
    for (const [tag, text] of [['small', asset.collection + ' / ' + asset.tags[0]], ['h3',asset.title], ['p',asset.description]]) {
      const el = document.createElement(tag); el.textContent = text; box.append(el);
    }
    const links = document.createElement('div'); links.className = 'guide-links';
    for (const [text,url,style] of [['打开官方示例 ↗',asset.sourceUrl,'primary'],['看板示例 ↗',asset.extraUrl,'secondary'],['项目源码 ↗',asset.repoUrl,'secondary']]) {
      if (!url || !/^https:\/\//.test(url)) continue;
      const a = document.createElement('a'); a.href=url; a.className=style; a.target='_blank'; a.rel='noopener noreferrer'; a.textContent=text; links.append(a);
    }
    box.append(links); node.replaceChildren(box);
  }
  return {shelves,facets,specimen,detail};
})();
