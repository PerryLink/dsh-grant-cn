<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-tool-card-2026-12-13.png" width="100%" alt="dsh-grant-cn का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में grant_check कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और टूल का वास्तविक आउटपुट">

<sub>19-आइटम स्टार्टर चेकलिस्ट 19/19 मिलती है, विज्ञान-प्रश्न गुण C, प्रोजेक्ट प्रकार 其他; उसी टर्न में बजट गणित (प्रत्यक्ष 35 + अप्रत्यक्ष 6 = 41) पास होता है और 4 फ़ाइलों वाले पैक में 2 समस्याएँ मिलती हैं।</sub>

# dsh-grant-cn

वर्तमान संस्करण `0.1.14`।

**सबमिट करने से पहले: चेकलिस्ट पूरी है, बजट का गणित सही है, और सामग्री पैक वास्तव में तैयार है?**

*चीनी अनुदान आवेदनों (चीन के राष्ट्रीय प्राकृतिक विज्ञान फ़ाउंडेशन और समान) के लिए एक स्टार्टर चेकलिस्ट: 19 संरचना / गुण / घोषणा जाँचें, बजट का गणित और संरचना सत्यापन, और आवेदन-सामग्री पैक स्कैन। एक कीवर्ड चेकलिस्ट, समीक्षा निर्णय नहीं।*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## यह क्या करता है

- **`grant_check`** — 19 आइटम जाँचता है: प्रोजेक्ट शीर्षक, सार, **विज्ञान-प्रश्न गुण A/B/C/D**, औचित्य, उद्देश्य, अनुसंधान सामग्री, अनुसंधान योजना, तकनीकी मार्ग, नवाचार, व्यवहार्यता, अनुसंधान आधार, कार्य परिस्थितियाँ, आवेदक/टीम, बजट, बजट औचित्य, नैतिकता, डेटा साझाकरण, कोटा, संदर्भ। मिलान में कैरेक्टर लोकेटर होता है; अनुपस्थित आइटम में सलाह होती है। यह कवरेज, मुख्य अनुपस्थित आइटम, पहचाने गए गुण और प्रोजेक्ट प्रकार (青年/面上/重点/优青/杰青/अन्य — केवल मेटाडेटा) भी बताता है।
- **`grant_budget`** — जाँचता है कि श्रेणियाँ अनुमति सूची में हैं, रकमें ऋणात्मक नहीं हैं, कोई श्रेणी दोहराई नहीं गई, प्रत्यक्ष / अप्रत्यक्ष / कुल योग आइटम की रकमों से मेल खाते हैं, और कम से कम एक बजट आधार दिया गया है। डिफ़ॉल्ट श्रेणियाँ: **设备费 उपकरण, 业务费 संचालन, 劳务费 श्रम, 间接费用 अप्रत्यक्ष** — 2021 से NSFC द्वारा उपयोग की जाने वाली तीन प्रत्यक्ष-लागत श्रेणियाँ और अप्रत्यक्ष लागत; `categories` उन्हें बदल सकता है।
- **`grant_pack`** — सामग्री निर्देशिका स्कैन करता है: आवेदन पाठ, बजट शीट, नैतिकता अनुमोदन, प्रतिबद्धता/घोषणा, CV, प्रतिनिधि-परिणाम अनुलग्नक; अनुपस्थित आइटम सलाह के साथ वर्गीकृत होते हैं; JSON + Markdown लौटाता है।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-light.svg" width="100%" alt="dsh-grant-cn संरचना: आवेदन पाठ या कार्यक्षेत्र पथ पहले 19 कीवर्ड जाँचों से गुजरता है (कैरेक्टर लोकेटर और सलाह के साथ), फिर बजट गणित और संरचना सत्यापन से, और अंत में केवल फ़ाइल नाम से सामग्री-पैक स्कैन से; आउटपुट JSON, Markdown और एक REP v1 एविडेंस रिकॉर्ड हैं, और अंतिम निर्णय आवेदक और समीक्षकों के पास रहता है">
</picture>

*संरचना: जाँच → बजट → पैक; 19-आइटम चेकलिस्ट, बजट परिणाम और सामग्री रिपोर्ट तीन अलग आउटपुट हैं, और उनमें से कोई भी समीक्षा निर्णय नहीं है। डायग्राम के अंदर टोकन लेबल असली टूल और फ़ील्ड के नाम हैं, इसलिए एक ही चित्र पाँचों भाषाओं के लिए काम आता है।*

## यह क्या नहीं करता

- **कोई समीक्षा निर्णय नहीं।** कीवर्ड मिलान ≠ पर्याप्त तर्क; दूसरा शब्दांकन छूट सकता है। आउटपुट "फ़ंडिंग मिलेगी या नहीं" का अनुमान नहीं लगाता।
- **कोई नीति-आंकड़े अंतर्निहित नहीं।** अप्रत्यक्ष-लागत अनुपात, कोटा नियम और आयु/पद की पात्रता चालू वर्ष की गाइड के अनुसार होती है; प्लगइन उन्हें हार्ड-कोड नहीं करता — `grant_budget` केवल गणित और संरचना जाँचता है।
- **कोई docx/pdf पार्सिंग नहीं।** पहले `.md`/`.txt` में बदलें; PDF के लिए `dsh-doc-anchor` से टेक्स्ट निकालें।
- **कोई अपलोड, कोई रूपांतरण, कोई नाम-परिवर्तन नहीं।** सामग्री पैक केवल रीड-ओनली स्कैन होता है।
- **आधिकारिक टेम्पलेट का विकल्प नहीं।** 19 आइटम एक स्टार्टर चेकलिस्ट हैं, NSFC समीक्षा फ़ॉर्म नहीं।

## चेकलिस्ट आइटम और गंभीरता

मुख्य आइटम (अनुपस्थित = warning): प्रोजेक्ट शीर्षक, सार, विज्ञान-प्रश्न गुण, औचित्य, उद्देश्य, अनुसंधान सामग्री, अनुसंधान योजना, तकनीकी मार्ग, नवाचार, व्यवहार्यता, अनुसंधान आधार, बजट, बजट औचित्य।

गैर-मुख्य आइटम (अनुपस्थित = info): कार्य परिस्थितियाँ, आवेदक/टीम, नैतिकता, डेटा साझाकरण, कोटा, संदर्भ।

## टूल

### `grant_check`

`{ text? | path?, persist? }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `grant_budget`

`{ items: [{category, amount, note?}], totalDirect?, totalIndirect?, total?, categories?, indirectCategories? }` → `{ ok, budget }`.

`budget.valid` का अर्थ केवल यह है कि fail-स्तर की कोई समस्या नहीं है।

### `grant_pack`

`{ path? }` → `{ ok, materials, exports: {json, markdown} }`.

### त्रुटि कोड

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `STORE_ERROR`

## अनुकूलता और इंस्टॉल

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.1`** (सत्यापित 2026-12-12); peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (`24.22.1` पर परीक्षित), केवल ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| रनटाइम निर्भरताएँ | **शून्य** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
dsh --profile <name> --dump-config | grep dsh-grant-cn
```

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | `false` कुछ भी माउंट नहीं करता |
| `root` | `.grant-cn` | स्टोर, रिकॉर्ड और एक्सपोर्ट की जड़ |
| `workspaceRoot` | `process.cwd()` | पथ इसके अंदर ही रहने चाहिए |
| `maxChars` | `1000000` | कैरेक्टर सीमा (सीमा से अधिक होने पर विफल, कभी ट्रंकेट नहीं) |
| `persist` | `true` | क्या REP एविडेंस और रिकॉर्ड लिखे जाएँ |

## सुरक्षा सीमाएँ

- आवेदन रीड-ओनली है; लेखन केवल `root` के अंतर्गत होता है।
- `realpath` कंटेनमेंट सिमलिंक एस्केप को अस्वीकार करता है।
- docx/pdf स्पष्ट रूप से अस्वीकार किए जाते हैं; सीमा से अधिक इनपुट ट्रंकेट होने के बजाय विफल होता है; फ़ाइलें पढ़े जाने से पहले बाइट आकार से अस्वीकार की जाती हैं।
- सामग्री स्कैन केवल फ़ाइल नाम देखता है और सामग्री नहीं खोलता।

## मूल्यांकन

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-grant-cn-tool-card-2026-12-13.png`: टूल का वास्तविक आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; इस रिपॉज़िटरी में `samples/quickstart` नहीं है, इसलिए इनपुट टूल स्कीमा और README से बनाया गया न्यूनतम वैध इनपुट है और spec में `input_constructed: true` के रूप में चिह्नित है; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं।

![dsh-grant-cn: रिपॉज़िटरी के गेटों का एक वास्तविक रन — TypeScript बिल्ड, 3 फ़ाइलों की टेस्ट सूट और पैकेज-सतह जाँच, सब ऑफ़लाइन](https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-demo.gif)

*इलस्ट्रेटिव मॉकअप — वास्तविक कमांड आउटपुट से रेंडर किए गए फ़्रेम; यह स्क्रीनशॉट नहीं है।*

*एनिमेटेड: रिपॉज़िटरी के अपने `pnpm run build` → `pnpm test` → `pnpm run verify:package` का वास्तविक stdout (ऑफ़लाइन fixture, कोई नेटवर्क नहीं; 2026-11-21 को पुनः चलाया गया)। सूट 3 फ़ाइलों में 20 परीक्षण पास करता है।*

**20 परीक्षण**: चीनी क्रमांकित अनुभागों का विभाजन, पूर्ण आवेदन 19/19 पर, खाली आवेदन के लिए अनुपस्थित आइटम और गुण संकेत, चारों गुण और प्रोजेक्ट-प्रकार पहचान (优青/杰青 की प्राथमिकता मिलान सहित), बजट (सुसंगत पास, योग बेमेल, ऋणात्मक रकम, अज्ञात श्रेणी, दोहरी श्रेणी, खाली बजट, कोई आधार नहीं, अमान्य रकम जो योग को दूषित नहीं करती), runtime (वैध REP रिकॉर्ड, फ़ाइल पढ़ना, कार्यक्षेत्र से बाहर / बाइनरी / सीमा से अधिक की अस्वीकृति जिसमें पढ़ने से पहले बाइट सीमा भी शामिल है, बजट फ़ील्ड सत्यापन), सामग्री-पैक स्कैन और एक्सपोर्ट, टूल स्कीमा और विफलता शाखाएँ, पैकेज अनुबंध।

कोई बेंचमार्क का दावा नहीं: सत्य-संदर्भ यह है कि "क्या कोई मनुष्य भी इस आइटम को अनुपस्थित मानेगा", जिसके लिए निर्णीत कॉर्पस चाहिए; वर्तमान साक्ष्य यूनिट fixture हैं।

## ज्ञात सीमाएँ (v0.1)

- चीनी कीवर्ड पहचान; अंग्रेज़ी या मिश्रित-भाषा आवेदन छूट जाएँगे।
- पात्रता (आयु, पद, चालू परियोजनाओं की संख्या, कोटा नियम) और चालू वर्ष के बजट अनुपात जाँचे नहीं जाते।
- सामग्री पैक फ़ाइल नाम और एकल निर्देशिका स्तर से आँका जाता है।
- चित्रों की स्पष्टता, फ़ॉन्ट, पृष्ठ संख्या और अन्य फ़ॉर्मेटिंग आवश्यकताएँ जाँची नहीं जाती हैं।

## लाइसेंस

Apache-2.0. कोई तृतीय-पक्ष रनटाइम कोड नहीं।

## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
