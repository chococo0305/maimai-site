// 物件データ（仮）。物件を追加・変更するときはこの配列を編集してください。
// type: "戸建て" | "マンション" | "土地"
const PROPERTIES = [
  {
    id: "h001", type: "戸建て", name: "南向き・陽当たり良好の新築戸建て", price: 4980,
    address: "東京都練馬区〇〇町1丁目", station: "西武池袋線「〇〇」駅 徒歩8分",
    layout: "4LDK", building: 98.5, land: 110.2, built: "2026年10月", structure: "木造2階建",
    parking: "1台", isNew: true,
    note: "全室南向きの明るい間取り。食洗機・床暖房付き。小学校まで徒歩5分の子育てしやすい環境です。"
  },
  {
    id: "m001", type: "マンション", name: "駅近・角部屋リノベーションマンション", price: 3680,
    address: "東京都杉並区〇〇2丁目", station: "JR中央線「〇〇」駅 徒歩4分",
    layout: "3LDK", building: 72.3, land: null, built: "2005年3月", structure: "RC造12階建 8階部分",
    parking: "空き要確認", isNew: true,
    note: "2026年にフルリノベーション済み。角部屋で二面採光、管理体制も良好です。"
  },
  {
    id: "l001", type: "土地", name: "建築条件なし・整形地", price: 2850,
    address: "埼玉県さいたま市〇〇区〇〇", station: "JR京浜東北線「〇〇」駅 徒歩12分",
    layout: "-", building: null, land: 132.0, built: "-", structure: "-",
    parking: "-", isNew: false,
    note: "南側道路に接する整形地。お好きなハウスメーカーで建築いただけます。"
  },
  {
    id: "h002", type: "戸建て", name: "閑静な住宅街の中古戸建て", price: 3280,
    address: "神奈川県川崎市〇〇区〇〇", station: "東急田園都市線「〇〇」駅 徒歩15分",
    layout: "3LDK+S", building: 105.8, land: 125.6, built: "2012年6月", structure: "木造2階建",
    parking: "2台", isNew: false,
    note: "ゆとりある敷地で駐車2台可。2024年に外壁塗装済み。"
  },
  {
    id: "m002", type: "マンション", name: "眺望良好・タワーマンション高層階", price: 7980,
    address: "東京都江東区〇〇3丁目", station: "東京メトロ有楽町線「〇〇」駅 徒歩6分",
    layout: "2LDK", building: 65.1, land: null, built: "2018年9月", structure: "RC造40階建 32階部分",
    parking: "空きあり", isNew: false,
    note: "コンシェルジュ・ゲストルーム・フィットネス完備。湾岸エリアの眺望が魅力です。"
  },
  {
    id: "m003", type: "マンション", name: "単身・DINKSに人気のコンパクトマンション", price: 2380,
    address: "東京都品川区〇〇5丁目", station: "JR山手線「〇〇」駅 徒歩7分",
    layout: "1LDK", building: 40.2, land: null, built: "2015年2月", structure: "RC造10階建 5階部分",
    parking: "なし", isNew: true,
    note: "都心へのアクセス良好。ペット飼育可（規約あり）。"
  }
];

const ICONS = {
  "戸建て": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  "マンション": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/></svg>',
  "土地": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 18l5-8 4 5 3-3 6 6z"/><circle cx="17" cy="7" r="2"/></svg>'
};
const TYPE_CLASS = { "戸建て": "house", "マンション": "mansion", "土地": "land" };

function formatPrice(man) {
  if (man >= 10000) {
    const oku = Math.floor(man / 10000), rest = man % 10000;
    return oku + "億" + (rest ? rest.toLocaleString() + "万" : "") + "円";
  }
  return man.toLocaleString() + "万円";
}

function thumbHTML(p) {
  return `<div class="thumb ${TYPE_CLASS[p.type]}">${ICONS[p.type]}</div>`;
}

function cardHTML(p) {
  const area = p.building ? `建物 ${p.building}㎡` : `土地 ${p.land}㎡`;
  return `<a class="card" href="property.html?id=${p.id}">
    ${thumbHTML(p)}
    <div class="card-body">
      <span class="tag">${p.type}</span>${p.isNew ? '<span class="tag new">NEW</span>' : ""}
      <h3>${p.name}</h3>
      <div class="price">${formatPrice(p.price)}</div>
      <div class="meta">${p.layout !== "-" ? p.layout + "／" : ""}${area}<br>${p.station}</div>
    </div>
  </a>`;
}
