<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-tool-card-2026-12-13.png" width="100%" alt="dsh-grant-cn ऐतिहासिक वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में grant_check कॉल और 19-आइटम रन">

<sub>ऐतिहासिक वास्तविक स्क्रीनशॉट (v0.1.13 कैप्चर, DSH v0.3.0-rc.1, 19-आइटम चेकलिस्ट): `grant_check` कार्ड में 19/19, गुण C और प्रोजेक्ट प्रकार 其他, उसी टर्न में बजट (प्रत्यक्ष 35 + अप्रत्यक्ष 6 = 41) और सामग्री (4 फ़ाइलें, 2 समस्याएँ)। यह मॉकअप नहीं है। 0.2.0 का render अधिक विस्तृत है और इसमें छूटे आइटम तथा सील किए गए रिकॉर्ड का पथ शामिल है; पुराना स्क्रीनशॉट निरंतरता के लिए रखा गया है।</sub>

# dsh-grant-cn

वर्तमान संस्करण `0.2.3`।

**सबमिट से पहले: क्या चेकलिस्ट वास्तव में मौजूद है, बजट की गणना सही है, सामग्री पैक तैयार है, और संख्याएँ मेल खाती हैं?**

*DeepSeek Harness के लिए चीनी फ़ंडिंग आवेदन की सबमिशन-पूर्व जाँच: 26-आइटम शुरुआती चेकलिस्ट, सेक्शन-आधारित विश्लेषण, बजट गणना और टेक्स्ट पार्सिंग, सामग्री डायरेक्टरी की पुनरावर्ती स्कैन, वैकल्पिक DSH Office kit से `.doc/.docx` टेक्स्ट रूपांतरण, दस्तावेज़ों के बीच तुलना, एक संयुक्त सील किया गया स्व-जाँच रिपोर्ट, और वैकल्पिक skill, `/grant` कमांड तथा Web टूल-परिणाम कार्ड। यह कीवर्ड/संरचना चेकलिस्ट है, समीक्षा का निर्णय नहीं।*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## यह क्या करता है

- **`grant_check`** — 26 आइटम जाँचता है: प्रोजेक्ट नाम, सारांश, **वैज्ञानिक प्रश्न गुण A/B/C/D**, औचित्य, उद्देश्य, अनुसंधान सामग्री, योजना, तकनीकी मार्ग, नवाचार, व्यवहार्यता, अनुसंधान आधार, कार्य-परिस्थितियाँ, आवेदक/टीम, बजट, बजट-स्पष्टीकरण, नैतिकता, डेटा साझाकरण, कोटा और संदर्भ; साथ ही मुख्य वैज्ञानिक प्रश्न, वार्षिक योजना, अपेक्षित परिणाम, चालू/समाप्त प्रोजेक्ट, सहयोगी इकाइयाँ और आवेदन कोड। यह सेक्शन-शीर्षक और मुख्य-टेक्स्ट मिलान को अलग दिखाता है; कवरेज, मुख्य छूटे आइटम, गुण, प्रोजेक्ट प्रकार, प्लेसहोल्डर, दोहराए शीर्षक और छोटे सेक्शन/लंबे सारांश की चेतावनी देता है। चरित्र और उद्धरण एंकर के साथ सील किया गया REP v1 रिकॉर्ड लिखता है। `.md/.txt` समर्थित; Office kit के साथ `.doc/.docx`; PDF के लिए `dsh-doc-anchor`।
- **`grant_budget`** — श्रेणियाँ, गैर-ऋणात्मक राशि, दोहराव, प्रत्यक्ष/अप्रत्यक्ष/कुल गणना, प्रति-आइटम बजट-स्पष्टीकरण और lump-sum मोड जाँचता है। संरचित `items`, बजट टेक्स्ट (Markdown तालिका या `设备费：35 万元` जैसी पंक्तियाँ) या workspace फ़ाइल स्वीकार करता है। श्रेणियाँ और वैकल्पिक अप्रत्यक्ष अनुपात सीमाएँ कॉलर देता है; दिनांकित `policy` वस्तु की अनुशंसा है। डिफ़ॉल्ट श्रेणियाँ: **设备费, 业务费, 劳务费, 间接费用**।
- **`grant_pack`** — प्रविष्टि/गहराई सीमाओं के साथ सामग्री डायरेक्टरी की पुनरावर्ती स्कैन: आवेदन, बजट, नैतिकता अनुमोदन, प्रतिबद्धता/घोषणा, CV, सहयोग समझौते, परिणाम अनुलग्नक। छूटे आइटम स्तर और सुझाव के साथ; एक फ़ाइल कई प्रकार से मेल खा सकती है; वैकल्पिक SHA-256; JSON + Markdown निर्यात। दिनांकित `requirements` नीति प्रोजेक्ट प्रकार के लिए छूटे आइटम की गंभीरता बढ़ा/घटा सकती है।
- **`grant_report`** — जाँच, वैकल्पिक बजट, वैकल्पिक सामग्री और दस्तावेज़-तुलना को एक सील किए गए स्व-जाँच रिपोर्ट में जोड़ता है, Markdown/JSON/SARIF और REP रिकॉर्ड के साथ।
- **`grant_crosscheck`** — टेक्स्ट में बताई गई बजट संख्याओं को बजट परिणाम से तुलना करता है, बजट जाँचा गया हो पर सामग्री में बजट फ़ाइल न हो तो चेतावनी देता है, और पढ़ने योग्य आवेदन होने पर प्रोजेक्ट नाम/आवेदक/प्रकार की तुलना करता है, और घोषित अवधि के बाहर वार्षिक योजना वर्षों को चिह्नित करता है।
- **`grant_eligibility`** — पुष्टि करने योग्य तथ्यों की सूची (आयु, पद, डिग्री, संस्था, प्रोजेक्ट प्रकार, सक्रिय प्रोजेक्ट, इस वर्ष के आवेदन, प्रतिबंध, सहयोगी इकाइयाँ, रोज़गार स्थिति)। दिनांकित प्रश्न-पैक स्वीकार करता है; पात्रता या कोटा का निर्णय कभी नहीं देता।
- **वैकल्पिक सतहें** — `grant-cn` skill, `/grant` कमांड और Web कार्ड। DSH 0.3.0-rc.3 के Chat मोड में मॉडल टूल केवल Web search/fetch तक सीमित हैं; Standard या PTC उपयोग करें।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-light.svg" width="100%" alt="dsh-grant-cn संरचना: टेक्स्ट या workspace पथ 26 चेकलिस्ट आइटम (स्थान और सलाह) से गुज़रता है, फिर बजट गणना और टेक्स्ट पार्सिंग, फिर सामग्री की पुनरावर्ती स्कैन; आउटपुट JSON, Markdown, SARIF और सील किया गया REP रिकॉर्ड हैं">
</picture>

*संरचना: जाँच → बजट → सामग्री; 26-आइटम चेकलिस्ट, बजट परिणाम और सामग्री रिपोर्ट अलग-अलग आउटपुट हैं; `grant_report` उन्हें एक सील किए गए रिपोर्ट में जोड़ता है। इनमें से कोई भी समीक्षा निर्णय नहीं है। आरेख के लेबल वास्तविक टूल और फ़ील्ड नाम हैं, इसलिए यही चित्र पाँचों भाषाओं में काम करता है।*

## यह क्या नहीं करता

- **समीक्षा निर्णय नहीं देता।** कीवर्ड/शीर्षक मिलना ≠ पर्याप्त तर्क; दूसरे शब्दों में लिखा गया छूट सकता है। "फ़ंडिंग मिलेगी या नहीं" का अनुमान नहीं देता।
- **नीति संख्याएँ शामिल नहीं।** अप्रत्यक्ष लागत अनुपात, कोटा नियम और आयु/पद पात्रता एन्कोड नहीं हैं। `grant_budget` गणना और संरचना जाँचता है; अनुपात सीमाएँ कॉलर देता है (दिनांकित policy की अनुशंसा)। `grant_eligibility` केवल तथ्य पूछता है। शुरुआती पैक की सारांश/सेक्शन-लंबाई सीमाएँ पैक के heuristic फ़ील्ड हैं और उन्हें बदला जा सकता है।
- **PDF नहीं पढ़ता।** `dsh-doc-anchor` से टेक्स्ट निकालें। Word के लिए वैकल्पिक DSH Office kit या `.md`/`.txt` रूपांतरण आवश्यक है।
- **अपलोड नहीं करता और रिमोट workspace नहीं पढ़ता।** सब कुछ स्थानीय है; रिमोट execution host से जुड़ी Session स्पष्ट रूप से विफल होती है। Office kit रूपांतरण स्थानीय और अस्थायी है।
- **आधिकारिक टेम्पलेट का विकल्प नहीं।** 26 आइटम शुरुआती चेकलिस्ट हैं, NSFC समीक्षा फ़ॉर्म नहीं।
- **सामग्री के अंतर्वस्तु का निर्णय या पृष्ठ/फ़ॉन्ट/चित्र की जाँच नहीं।** स्कैन फ़ाइल नाम से वर्गीकृत करता है, पुनरावृत्ति और hash कर सकता है, पर दस्तावेज़ पढ़कर यह नहीं तय करता कि वह पर्याप्त है या नहीं।

## चेकलिस्ट आइटम और गंभीरता

मुख्य (छूटा = warning): प्रोजेक्ट नाम, सारांश, वैज्ञानिक प्रश्न गुण, औचित्य, उद्देश्य, अनुसंधान सामग्री, योजना, तकनीकी मार्ग, नवाचार, व्यवहार्यता, अनुसंधान आधार, बजट, बजट-स्पष्टीकरण, मुख्य वैज्ञानिक प्रश्न, वार्षिक योजना, अपेक्षित परिणाम।

गैर-मुख्य (छूटा = info): कार्य-परिस्थितियाँ, आवेदक/टीम, नैतिकता, डेटा साझाकरण, कोटा, संदर्भ, चालू प्रोजेक्ट, समाप्त प्रोजेक्ट, सहयोगी इकाइयाँ, आवेदन कोड।

डिफ़ॉल्ट पैक `nsfc-starter@grant-cn/v0.2.0` है; इसमें `asOf`, स्रोत-नोट, `abstractMaxChars`/`minSectionChars` सीमाएँ और सामग्री-फ़िंगरप्रिंट है, जो evidence पहचान में शामिल होता है। अपना JSON पैक आइटम, प्रोजेक्ट-प्रकार फ़िल्टर और सीमाएँ बदल सकता है। अंतर्निहित पैक सभी प्रोजेक्ट प्रकारों पर वही 26 आइटम लागू करता है; कस्टम पैक आइटम के `schemes` array प्रति-प्रकार आइटम चुनते हैं।

## टूल

### `grant_check`

`{ text? | path?, persist?, scheme?, checklist? }` → `{ ok, analysis, evidenceId?, recordPath?, recordHash?, manifestHash? }`.

`analysis` में sections, findings (स्थान, शीर्षक/मुख्य-टेक्स्ट मिलान, सेक्शन), attributes, scheme, warnings, placeholders, checklist मेटाडेटा और वैकल्पिक limits हैं। `persist` प्लगइन कॉन्फ़िग से आता है; जाँच सील किया गया REP रिकॉर्ड लिखती है और लौटाने से पहले उसे सत्यापित करती है।

### `grant_budget`

`{ items? | text? | path?, totalDirect?, totalIndirect?, total?, categories?, indirectCategories?, fundingMode?, policy?, unit? }` → `{ ok, budget }`.

`budget.valid` केवल यह बताता है कि fail-स्तर की समस्या नहीं है। `policy` = `{ asOf, source?, indirectRatioMaxPercent?, indirectRatioMinPercent? }`; `asOf` अनिवार्य है।

### `grant_pack`

`{ path?, maxEntries?, depth?, hash?, requirements? }` → `{ ok, materials, exports: { json, markdown } }`.

`depth` जड़ के नीचे अधिकतम डायरेक्टरी स्तर है (0 केवल जड़); `maxEntries` फ़ाइल-दौरे की सीमा; `hash` प्रति फ़ाइल SHA-256। `requirements` = `{ asOf, source?, scheme?, required: { kind: severity } }`; यह केवल छूटे आइटम की गंभीरता बदलता है।

### `grant_report`

`{ text? | path?, persist?, scheme?, checklist?, budget?, materials?, materialRequirements? }` → `{ ok, analysis, budget?, materials?, materialRequirements?, crosschecks, evidenceIds, reportId, exports: { markdown, json, sarif }, recordPath?, recordHash?, manifestHash? }`.

`budget` का JSON आकार `grant_budget` जैसा है; `materials` डायरेक्टरी पथ है; `materialRequirements` `grant_pack` के `requirements` जैसा है। फ़ाइलें `<root>/exports/grant-report-<id>/` में लिखी जाती हैं।

### `grant_crosscheck`

`{ text? | path?, scheme?, checklist?, budget?, materials? }` → `{ ok, checks, analysis, budget?, materials? }`.

टेक्स्ट से स्पष्ट रूप से निकाले जा सकने वाले बजट अंकों (कुल/प्रत्यक्ष/अप्रत्यक्ष, इकाई सहित) की तुलना करता है; न मिलने पर स्पष्ट कहता है। यह भी बता सकता है कि बजट जाँचा गया पर सामग्री में बजट फ़ाइल नहीं है, और पढ़ने योग्य आवेदन होने पर प्रोजेक्ट नाम/आवेदक/प्रकार की तुलना करता है, और घोषित अवधि के बाहर वार्षिक योजना वर्षों को चिह्नित करता है।

### `grant_eligibility`

`{ facts?, policy? }` → `{ ok, questions, answered, required, unansweredRequired, policy?, note }`.

`facts` फ़ील्ड-मान वस्तु है। `policy` दिनांकित प्रश्न-पैक है: `{ asOf, source?, id?, version?, questions: [{ id, field, question, required? }] }`. परिणाम प्रश्नावली है, पात्रता का निर्णय कभी नहीं।

### वैकल्पिक `/grant` कमांड

```text
/grant check <path>
/grant budget <path>
/grant pack [dir]
/grant report <path> [budget-path] [materials-dir]
/grant help
```

बिना model turn चलता है; केवल तब उपलब्ध जब profile में `ctx.commands` हो।

### सील किए गए रिकॉर्ड का सत्यापन

```sh
dsh-rep-verify <record.rep.json> --objects <REP store>/objects
```

स्थानीय store के साथ `<REP store>` = `<root>/store`. `ctx.researchEvidence` माउंट होने पर ऑब्जेक्ट उस सेवा के store में होते हैं। जाँच चरित्र एंकर उद्धरण के साथ लिखती है, इसलिए verifier मिले टेक्स्ट को फिर से खोज सकता है।

### त्रुटि कोड

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `INVALID_CHECKLIST` · `CONVERSION_FAILED` · `REMOTE_HOST_UNSUPPORTED` · `PERMISSION_DENIED` · `IO_ERROR` · `STORE_ERROR`

अपेक्षित विफलताएँ `HarnessError` उपवर्ग के रूप में फेंकी जाती हैं; खराब क्रॉस-फ़ील्ड आर्ग्युमेंट `ToolArgsError` (`INVALID_ARGS`)।

## अनुकूलता और इंस्टॉल

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.4`**; 2026-12-18 को 0.3.0-rc.4 टूलचेन से पैकेज गेट और एक पृथक web profile में इंस्टॉल/बूट किया गया। Chat मोड कस्टम टूल छिपाता है; Standard या PTC उपयोग करें। |
| Node | `^22.19.0 \|\| >=24.9.0` (परीक्षित `24.22.3`), केवल ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`; `@deepseek-ai/dsh-error`; `@deepseek-ai/dsh-tools`; `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`; `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| रनटाइम निर्भरताएँ | **शून्य** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
dsh --profile <name> --dump-config | grep dsh-grant-cn
```

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | `false` कुछ भी माउंट नहीं करता |
| `root` | `.grant-cn` | store, records और exports की जड़; सापेक्ष मान Session workspace का अनुसरण करता है |
| `workspaceRoot` | `process.cwd()` | Session working directory न होने पर fallback (टेस्ट/लाइब्रेरी) |
| `maxChars` | `1000000` | अक्षर सीमा (अधिक होने पर विफल, कभी ट्रंक नहीं) |
| `persist` | `true` | जाँच REP evidence और सील रिकॉर्ड लिखती है या नहीं |
| `checklist` | खाली | वैकल्पिक चेकलिस्ट JSON पथ, workspace के सापेक्ष |
| `packMaxEntries` | `2000` | एक सामग्री स्कैन में अधिकतम फ़ाइलें |
| `packMaxDepth` | `2` | सामग्री जड़ के नीचे अधिकतम डायरेक्टरी स्तर |

## सुरक्षा सीमाएँ

- प्रस्ताव केवल-पठन है; लेखन केवल `root` के अंतर्गत। `persist: true` पर प्रस्ताव टेक्स्ट REP object store में लिखा जाता है; `root` को निजी रखें और version control से बाहर रखें।
- `realpath` containment symlink escape अस्वीकार करता है; रिमोट execution host वाली Session स्पष्ट रूप से अस्वीकृत होती है।
- सीमा से अधिक इनपुट ट्रंक नहीं होता, विफल होता है; फ़ाइलें पढ़ने से पहले बाइट-आकार पर अस्वीकृत; बाइनरी इनपुट अस्वीकृत।
- `.doc/.docx` रूपांतरण वैकल्पिक DSH Office kit से; PDF यहाँ अस्वीकृत, `dsh-doc-anchor` से टेक्स्ट निकालें।
- सामग्री स्कैन केवल-पठन; hash केवल अनुरोध पर फ़ाइल बाइट पढ़ता है (`grant_report` रिपोर्ट के हिस्से के रूप में hash करता है)।
- Web कार्ड केवल सहेजे गए सीमित presentation metadata पढ़ता है; कोई I/O नहीं।

## मूल्यांकन

मुख्य चित्र `capture.json` और `docs/assets/dsh-grant-cn-tool-card-2026-12-13.png` में दर्ज ऐतिहासिक वास्तविक स्क्रीनशॉट है (v0.1.13 कैप्चर, DSH v0.3.0-rc.1)। यह वास्तविक टूल-परिणाम स्क्रीनशॉट के रूप में रखा गया है; 0.2.0 आउटपुट अधिक समृद्ध है क्योंकि छूटे आइटम और सील रिकॉर्ड पथ अब मॉडल और कार्ड तक पहुँचते हैं।

सूट में **7 फ़ाइलों में 42 टेस्ट** हैं (टेस्ट रन का परिणाम अधिकारिक है)। इसमें चीनी क्रमांकन और `（一）`/`（1）` शीर्षक, 26-आइटम कवरेज, section/body चेतावनी, चेकलिस्ट पैक और प्रोजेक्ट-प्रकार फ़िल्टर, बजट गणना/टेक्स्ट पार्सिंग, सील REP रिकॉर्ड और दोहराई जाँच, सामग्री की पुनरावृत्ति/hash/सीमाएँ, fake kit से Office रूपांतरण, रिपोर्ट निर्यात, दस्तावेज़-तुलना, पात्रता प्रश्न, `/grant` कमांड, टूल त्रुटि अनुबंध, client कार्ड पंजीकरण/रेंडर और पैकेज मेनिफ़ेस्ट शामिल हैं।

कोई बेंचमार्क दावा नहीं: सच्चाई "क्या मनुष्य भी कहेगा कि यह आइटम छूटा है" है, जिसके लिए adjudicated corpus चाहिए; वर्तमान प्रमाण unit fixtures हैं।

## ज्ञात सीमाएँ (v0.2)

- चीनी कीवर्ड/शीर्षक पहचान; अंग्रेज़ी या मिश्रित भाषा के प्रस्तावों में कुछ छूट सकता है।
- PDF पार्स नहीं; Word के लिए Office kit या रूपांतरण आवश्यक।
- पात्रता और कोटा नियमों का निर्णय नहीं; टूल केवल तथ्य पूछता है। नीति संख्याएँ शामिल नहीं; वर्तमान गाइड से आनी चाहिए (दिनांकित policy वस्तु उपयोग करें)।
- सामग्री पैक फ़ाइल नाम से वर्गीकृत; अंतर्वस्तु नहीं देखी जाती। दस्तावेज़-तुलना स्पष्ट संख्याएँ और, जब उपलब्ध हो, आवेदन के प्रोजेक्ट नाम/आवेदक/प्रकार फ़ील्ड और घोषित अवधि के सापेक्ष वार्षिक योजना वर्ष देखती है।
- आरेख की स्पष्टता, फ़ॉन्ट, पृष्ठ संख्या और अन्य फ़ॉर्मेट आवश्यकताएँ नहीं जाँची जातीं।
- DSH Chat मोड कस्टम मॉडल टूल शामिल नहीं करता; Standard या PTC उपयोग करें।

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
