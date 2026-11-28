// Plain-language guidance for each class, in English and Hindi.
// General, widely accepted practices only. No chemical names or doses: those depend on
// local rules and conditions, so farmers are directed to their KVK / Kisan Call Centre.

export type Lang = 'en' | 'hi'
export interface Info {
  crop: Record<Lang, string>
  name: Record<Lang, string>
  healthy?: boolean
  cause?: Record<Lang, string>
  urgent?: boolean
  signs?: Record<Lang, string>
  steps?: Record<Lang, string[]>
}

const CROPS: Record<string, Record<Lang, string>> = {
  Apple: { en: 'Apple', hi: 'सेब' }, Blueberry: { en: 'Blueberry', hi: 'ब्लूबेरी' }, 'Cherry_(including_sour)': { en: 'Cherry', hi: 'चेरी' },
  'Corn_(maize)': { en: 'Maize (corn)', hi: 'मक्का' }, Grape: { en: 'Grape', hi: 'अंगूर' }, Orange: { en: 'Orange (citrus)', hi: 'संतरा (नींबू वर्गीय)' },
  Peach: { en: 'Peach', hi: 'आड़ू' }, 'Pepper,_bell': { en: 'Capsicum (bell pepper)', hi: 'शिमला मिर्च' }, Potato: { en: 'Potato', hi: 'आलू' },
  Raspberry: { en: 'Raspberry', hi: 'रसभरी' }, Soybean: { en: 'Soybean', hi: 'सोयाबीन' }, Squash: { en: 'Squash / pumpkin', hi: 'कद्दू / स्क्वैश' },
  Strawberry: { en: 'Strawberry', hi: 'स्ट्रॉबेरी' }, Tomato: { en: 'Tomato', hi: 'टमाटर' },
}

const FUNGUS = { en: 'Fungus', hi: 'फफूंद' }
const BACTERIA = { en: 'Bacteria', hi: 'जीवाणु' }
const VIRUS = { en: 'Virus', hi: 'विषाणु (वायरस)' }

const D: Record<string, Omit<Info, 'crop'>> = {
  Apple_scab: { name: { en: 'Apple scab', hi: 'सेब का स्कैब (पपड़ी रोग)' }, cause: FUNGUS,
    signs: { en: 'Olive-green to dark, velvety spots on leaves; rough dark patches on fruit.', hi: 'पत्तियों पर जैतूनी-हरे से गहरे, मखमली धब्बे; फलों पर खुरदरे काले धब्बे।' },
    steps: { en: ['Collect and destroy fallen leaves; the fungus survives winter in them.', 'Prune so air and sunlight reach inside the tree.', 'Plant scab-resistant varieties when replanting.', 'Ask your KVK about protective sprays early in the season.'],
      hi: ['गिरी हुई पत्तियाँ इकट्ठा करके नष्ट करें; फफूंद इन्हीं में सर्दी बिताती है।', 'छँटाई करें ताकि पेड़ के अंदर हवा और धूप पहुँचे।', 'नए पौधे लगाते समय रोग-प्रतिरोधी किस्में चुनें।', 'मौसम की शुरुआत में बचाव के छिड़काव के लिए KVK से सलाह लें।'] } },
  Black_rot_apple: { name: { en: 'Black rot', hi: 'काला सड़न' }, cause: FUNGUS,
    signs: { en: 'Purple-edged "frog-eye" spots on leaves; fruit rots black; sunken cankers on branches.', hi: 'पत्तियों पर बैंगनी किनारे वाले गोल धब्बे; फल काले होकर सड़ते हैं; टहनियों पर धँसे घाव।' },
    steps: { en: ['Remove dried, mummified fruit and dead or cankered wood.', 'Prune during dry weather and burn or bury the cuttings.', 'Keep the orchard floor clean.'],
      hi: ['सूखे, सिकुड़े फल और सूखी या घाव वाली लकड़ी हटा दें।', 'सूखे मौसम में छँटाई करें और कटी डालियाँ जला दें या गाड़ दें।', 'बगीचे की ज़मीन साफ़ रखें।'] } },
  Cedar_apple_rust: { name: { en: 'Cedar apple rust', hi: 'सीडर-सेब रतुआ' }, cause: FUNGUS,
    signs: { en: 'Bright yellow-orange spots on leaves, later with tiny tubes underneath.', hi: 'पत्तियों पर चमकीले पीले-नारंगी धब्बे, बाद में नीचे की तरफ़ छोटे उभार।' },
    steps: { en: ['The fungus needs juniper (cedar) trees nearby to complete its life cycle; remove them if practical.', 'Choose rust-resistant apple varieties.', 'Ask your KVK about protective sprays around flowering.'],
      hi: ['इस फफूंद को पास में जुनिपर (सीडर) पेड़ चाहिए; संभव हो तो उन्हें हटाएँ।', 'रतुआ-प्रतिरोधी सेब की किस्में चुनें।', 'फूल आने के समय बचाव के छिड़काव के लिए KVK से पूछें।'] } },
  Powdery_mildew: { name: { en: 'Powdery mildew', hi: 'चूर्णिल आसिता (पाउडरी मिल्ड्यू)' }, cause: FUNGUS,
    signs: { en: 'White, flour-like powder on leaves and shoots; leaves may curl and dry.', hi: 'पत्तियों और टहनियों पर सफ़ेद, आटे जैसा पाउडर; पत्तियाँ मुड़कर सूख सकती हैं।' },
    steps: { en: ['Remove badly affected leaves and shoots.', 'Give plants space and sunlight; avoid crowding.', 'Avoid excess nitrogen fertiliser, which favours soft new growth.', 'Ask your KVK about sulphur-based or other approved sprays.'],
      hi: ['ज़्यादा प्रभावित पत्तियाँ और टहनियाँ हटा दें।', 'पौधों के बीच दूरी और धूप रखें; भीड़ न करें।', 'नाइट्रोजन खाद ज़्यादा न डालें।', 'गंधक आधारित या अन्य अनुमोदित छिड़काव के लिए KVK से पूछें।'] } },
  Gray_leaf_spot: { name: { en: 'Grey leaf spot', hi: 'धूसर पत्ती धब्बा' }, cause: FUNGUS,
    signs: { en: 'Long, rectangular grey-tan spots running between the leaf veins.', hi: 'पत्ती की नसों के बीच लंबे, आयताकार धूसर-भूरे धब्बे।' },
    steps: { en: ['Rotate with a non-maize crop for at least one season.', 'Plough in or remove crop residue after harvest.', 'Sow resistant hybrids.'],
      hi: ['कम से कम एक मौसम मक्का के बजाय दूसरी फ़सल लगाएँ (फ़सल चक्र)।', 'कटाई के बाद फ़सल अवशेष जुताई करके मिट्टी में मिलाएँ या हटाएँ।', 'रोग-प्रतिरोधी संकर किस्में बोएँ।'] } },
  Common_rust: { name: { en: 'Common rust', hi: 'सामान्य रतुआ' }, cause: FUNGUS,
    signs: { en: 'Small cinnamon-brown, powdery bumps on both sides of the leaf.', hi: 'पत्ती के दोनों तरफ़ छोटे दालचीनी-भूरे, पाउडर जैसे उभार।' },
    steps: { en: ['Usually mild; grow resistant hybrids.', 'Sow on time; late-sown crops suffer more.', 'If it spreads early and fast, ask your KVK about a spray.'],
      hi: ['अक्सर हल्का होता है; प्रतिरोधी संकर किस्में लगाएँ।', 'समय पर बुवाई करें; देर से बोई फ़सल पर ज़्यादा असर होता है।', 'अगर जल्दी और तेज़ी से फैले, तो छिड़काव के लिए KVK से पूछें।'] } },
  Northern_leaf_blight: { name: { en: 'Northern leaf blight', hi: 'उत्तरी पत्ती झुलसा (टर्सिकम)' }, cause: FUNGUS,
    signs: { en: 'Long, cigar-shaped grey-green to tan patches on leaves.', hi: 'पत्तियों पर लंबे, सिगार जैसे धूसर-हरे से भूरे धब्बे।' },
    steps: { en: ['Sow resistant hybrids.', 'Rotate crops and manage residue.', 'Ask your KVK if it appears before tasselling.'],
      hi: ['प्रतिरोधी संकर किस्में बोएँ।', 'फ़सल चक्र अपनाएँ और अवशेष का प्रबंधन करें।', 'नर फूल (टैसल) आने से पहले दिखे तो KVK से सलाह लें।'] } },
  Black_rot_grape: { name: { en: 'Black rot', hi: 'काला सड़न' }, cause: FUNGUS,
    signs: { en: 'Tan leaf spots with dark borders and tiny black dots; berries shrivel into hard black "mummies".', hi: 'पत्तियों पर गहरे किनारे वाले भूरे धब्बे और छोटे काले बिंदु; दाने सिकुड़कर सख़्त काले हो जाते हैं।' },
    steps: { en: ['Remove and destroy mummified berries and infected leaves.', 'Prune and train vines for good air flow.', 'Ask your KVK about protective sprays from early growth.'],
      hi: ['सिकुड़े काले दाने और संक्रमित पत्तियाँ हटाकर नष्ट करें।', 'बेलों की छँटाई करें ताकि हवा अच्छे से चले।', 'शुरुआती बढ़वार से बचाव के छिड़काव के लिए KVK से पूछें।'] } },
  Esca: { name: { en: 'Esca (black measles)', hi: 'एस्का (ब्लैक मीज़ल्स)' }, cause: FUNGUS,
    signs: { en: '"Tiger-stripe" yellow or red bands between veins; dark spots on berries. It is a disease of the wood.', hi: 'नसों के बीच बाघ जैसी पीली या लाल धारियाँ; दानों पर काले धब्बे। यह तने/लकड़ी का रोग है।' },
    steps: { en: ['There is no cure; cut out and burn infected wood.', 'Prune in dry weather and protect large pruning cuts.', 'Replace badly affected vines.'],
      hi: ['इसका इलाज नहीं है; संक्रमित लकड़ी काटकर जला दें।', 'सूखे मौसम में छँटाई करें और बड़े कटे हिस्सों को ढकें।', 'बहुत ज़्यादा प्रभावित बेलें बदल दें।'] } },
  Leaf_blight_grape: { name: { en: 'Leaf blight (Isariopsis leaf spot)', hi: 'पत्ती झुलसा (आइसैरियोप्सिस)' }, cause: FUNGUS,
    signs: { en: 'Irregular dark brown spots that join up; leaves dry and drop early.', hi: 'अनियमित गहरे भूरे धब्बे जो आपस में मिल जाते हैं; पत्तियाँ जल्दी सूखकर गिरती हैं।' },
    steps: { en: ['Remove infected leaves and fallen debris.', 'Improve air flow by canopy pruning.', 'Ask your KVK about a suitable spray.'],
      hi: ['संक्रमित पत्तियाँ और गिरा कचरा हटाएँ।', 'छँटाई करके हवा का बहाव बढ़ाएँ।', 'उचित छिड़काव के लिए KVK से पूछें।'] } },
  HLB: { name: { en: 'Citrus greening (HLB)', hi: 'सिट्रस ग्रीनिंग (एचएलबी)' }, cause: { en: 'Bacteria, spread by the citrus psyllid insect', hi: 'जीवाणु, जो सिट्रस सिला कीट से फैलता है' }, urgent: true,
    signs: { en: 'Blotchy, uneven yellowing of leaves; small, lopsided, bitter fruit.', hi: 'पत्तियों पर असमान, धब्बेदार पीलापन; छोटे, टेढ़े, कड़वे फल।' },
    steps: { en: ['There is no cure. Remove infected trees so they do not infect others.', 'Control the psyllid insect that spreads it.', 'Buy only certified disease-free plants.', 'Report it to your agriculture department or KVK.'],
      hi: ['इसका इलाज नहीं है। संक्रमित पेड़ हटाएँ ताकि दूसरे पेड़ बचें।', 'इसे फैलाने वाले सिला कीट को नियंत्रित करें।', 'केवल प्रमाणित रोग-मुक्त पौधे ही ख़रीदें।', 'कृषि विभाग या KVK को सूचना दें।'] } },
  Bacterial_spot: { name: { en: 'Bacterial spot', hi: 'जीवाणु धब्बा' }, cause: BACTERIA,
    signs: { en: 'Small, dark, water-soaked spots, often with a yellow ring; leaves may get holes or drop.', hi: 'छोटे, गहरे, पानी से भीगे जैसे धब्बे, अक्सर पीले घेरे के साथ; पत्तियों में छेद या झड़ना।' },
    steps: { en: ['Use disease-free seed and healthy seedlings.', 'Avoid overhead watering and do not work among wet plants.', 'Remove infected plants and debris; rotate crops for 2–3 years.', 'Ask your KVK about copper-based sprays.'],
      hi: ['रोग-मुक्त बीज और स्वस्थ पौध का उपयोग करें।', 'ऊपर से पानी न दें और गीले पौधों के बीच काम न करें।', 'संक्रमित पौधे और कचरा हटाएँ; 2–3 साल फ़सल चक्र अपनाएँ।', 'कॉपर आधारित छिड़काव के लिए KVK से पूछें।'] } },
  Early_blight: { name: { en: 'Early blight', hi: 'अगेती झुलसा' }, cause: FUNGUS,
    signs: { en: 'Brown spots with rings like a target, often with a yellow halo, starting on older lower leaves.', hi: 'निशाने जैसे छल्लों वाले भूरे धब्बे, अक्सर पीले घेरे के साथ, पहले नीचे की पुरानी पत्तियों पर।' },
    steps: { en: ['Remove infected lower leaves.', 'Mulch the soil so spores do not splash onto leaves.', 'Rotate crops; do not plant tomato, potato or brinjal in the same plot every year.', 'Ask your KVK about a suitable fungicide.'],
      hi: ['नीचे की संक्रमित पत्तियाँ हटा दें।', 'मिट्टी पर मल्च बिछाएँ ताकि बीजाणु पत्तियों पर न उछलें।', 'फ़सल चक्र अपनाएँ; हर साल उसी खेत में टमाटर, आलू या बैंगन न लगाएँ।', 'उचित फफूंदनाशी के लिए KVK से पूछें।'] } },
  Late_blight: { name: { en: 'Late blight', hi: 'पछेती झुलसा' }, cause: { en: 'Water mould (oomycete)', hi: 'जल फफूंद (ऊमाइसीट)' }, urgent: true,
    signs: { en: 'Dark, water-soaked patches that spread fast in cool, damp weather; white fuzz under leaves.', hi: 'गहरे, भीगे-से धब्बे जो ठंडे, नम मौसम में तेज़ी से फैलते हैं; पत्तियों के नीचे सफ़ेद रुई जैसी परत।' },
    steps: { en: ['Act today: it can destroy a field within days.', 'Pull out and destroy infected plants; do not compost them.', 'Avoid overhead watering; use certified healthy seed tubers.', 'Contact your KVK or Kisan Call Centre right away about a fungicide.'],
      hi: ['आज ही कदम उठाएँ: यह कुछ ही दिनों में पूरा खेत नष्ट कर सकता है।', 'संक्रमित पौधे उखाड़कर नष्ट करें; खाद में न डालें।', 'ऊपर से पानी न दें; प्रमाणित स्वस्थ बीज-कंद लगाएँ।', 'फफूंदनाशी के लिए तुरंत KVK या किसान कॉल सेंटर से संपर्क करें।'] } },
  Leaf_scorch: { name: { en: 'Leaf scorch', hi: 'पत्ती झुलसन' }, cause: FUNGUS,
    signs: { en: 'Many small purple spots that merge until the leaf looks burnt.', hi: 'कई छोटे बैंगनी धब्बे जो मिलकर पत्ती को जली हुई जैसी बना देते हैं।' },
    steps: { en: ['Remove infected leaves after harvest.', 'Avoid overhead watering; keep beds weed-free and airy.', 'Replant with healthy runners in a fresh bed.'],
      hi: ['कटाई के बाद संक्रमित पत्तियाँ हटाएँ।', 'ऊपर से पानी न दें; क्यारियाँ खरपतवार-मुक्त और हवादार रखें।', 'नई क्यारी में स्वस्थ पौध लगाएँ।'] } },
  Leaf_mold: { name: { en: 'Leaf mould', hi: 'पत्ती फफूंद' }, cause: FUNGUS,
    signs: { en: 'Pale yellow patches on top of leaves, olive-green velvety mould underneath. Common in humid, closed spaces.', hi: 'पत्तियों के ऊपर हल्के पीले धब्बे, नीचे जैतूनी-हरी मखमली फफूंद। नम, बंद जगहों में आम।' },
    steps: { en: ['Increase ventilation and reduce humidity (polyhouses especially).', 'Space and stake plants; remove lower leaves.', 'Water at the base, in the morning.'],
      hi: ['हवा का आवागमन बढ़ाएँ और नमी कम करें (ख़ासकर पॉलीहाउस में)।', 'पौधों में दूरी रखें, सहारा दें; नीचे की पत्तियाँ हटाएँ।', 'सुबह के समय जड़ के पास पानी दें।'] } },
  Septoria: { name: { en: 'Septoria leaf spot', hi: 'सेप्टोरिया पत्ती धब्बा' }, cause: FUNGUS,
    signs: { en: 'Many small round spots with dark edges and grey centres, with tiny black dots.', hi: 'गहरे किनारे और धूसर बीच वाले कई छोटे गोल धब्बे, जिनमें छोटे काले बिंदु होते हैं।' },
    steps: { en: ['Remove infected lower leaves early.', 'Mulch and avoid wetting the leaves.', 'Rotate crops and clear plant debris after harvest.'],
      hi: ['संक्रमित निचली पत्तियाँ जल्दी हटाएँ।', 'मल्च बिछाएँ और पत्तियों को गीला न करें।', 'फ़सल चक्र अपनाएँ और कटाई के बाद पौधों का कचरा साफ़ करें।'] } },
  Spider_mites: { name: { en: 'Spider mites', hi: 'मकड़ी घुन (स्पाइडर माइट)' }, cause: { en: 'Tiny pest, not a disease', hi: 'बहुत छोटा कीट, रोग नहीं' },
    signs: { en: 'Fine yellow speckles on leaves and thin webbing underneath; worse in hot, dry weather.', hi: 'पत्तियों पर बारीक पीले बिंदु और नीचे की तरफ़ पतला जाला; गर्म, सूखे मौसम में ज़्यादा।' },
    steps: { en: ['Spray plain water on the undersides of leaves to knock mites off.', 'Remove heavily infested leaves.', 'Avoid broad-spectrum insecticides that kill the mites’ natural enemies.', 'Ask your KVK about an approved miticide if needed.'],
      hi: ['पत्तियों के नीचे सादे पानी का छिड़काव करें।', 'ज़्यादा प्रभावित पत्तियाँ हटाएँ।', 'ऐसे कीटनाशक न डालें जो घुन के प्राकृतिक दुश्मनों को भी मार दें।', 'ज़रूरत हो तो अनुमोदित माइटनाशी के लिए KVK से पूछें।'] } },
  Target_spot: { name: { en: 'Target spot', hi: 'टारगेट स्पॉट (लक्ष्य धब्बा)' }, cause: FUNGUS,
    signs: { en: 'Brown spots with faint rings; can look like early blight.', hi: 'हल्के छल्लों वाले भूरे धब्बे; अगेती झुलसा जैसे दिख सकते हैं।' },
    steps: { en: ['Improve air flow: prune and space plants.', 'Remove infected leaves and crop debris.', 'Rotate crops.'],
      hi: ['छँटाई और दूरी रखकर हवा का बहाव बढ़ाएँ।', 'संक्रमित पत्तियाँ और फ़सल अवशेष हटाएँ।', 'फ़सल चक्र अपनाएँ।'] } },
  TYLCV: { name: { en: 'Yellow leaf curl virus', hi: 'पीला पत्ती मोड़क विषाणु (TYLCV)' }, cause: { en: 'Virus, spread by whiteflies', hi: 'विषाणु, जो सफ़ेद मक्खी से फैलता है' }, urgent: true,
    signs: { en: 'Leaves curl upwards and turn yellow at the edges; plants are stunted with few fruits.', hi: 'पत्तियाँ ऊपर की ओर मुड़ती हैं और किनारों से पीली पड़ती हैं; पौधे बौने रह जाते हैं, फल कम आते हैं।' },
    steps: { en: ['There is no cure. Pull out infected plants early to protect the rest.', 'Control whiteflies: yellow sticky traps, insect nets on nurseries.', 'Grow resistant varieties next season.'],
      hi: ['इसका इलाज नहीं है। बाकी पौधों को बचाने के लिए संक्रमित पौधे जल्दी उखाड़ें।', 'सफ़ेद मक्खी नियंत्रित करें: पीले चिपचिपे ट्रैप, नर्सरी पर कीट-जाली।', 'अगले मौसम में प्रतिरोधी किस्में लगाएँ।'] } },
  Mosaic: { name: { en: 'Tomato mosaic virus', hi: 'टमाटर मोज़ेक विषाणु' }, cause: VIRUS,
    signs: { en: 'Patchy light- and dark-green mottling; leaves may be twisted or narrow.', hi: 'हल्के और गहरे हरे रंग के चितकबरे धब्बे; पत्तियाँ मुड़ी या पतली हो सकती हैं।' },
    steps: { en: ['Remove infected plants. The virus spreads by touch and on tools.', 'Wash hands and tools; do not handle tobacco while working with plants.', 'Use clean seed and resistant varieties.'],
      hi: ['संक्रमित पौधे हटा दें। यह विषाणु छूने और औज़ारों से फैलता है।', 'हाथ और औज़ार धोएँ; पौधों के साथ काम करते समय तंबाकू न छुएँ।', 'साफ़ बीज और प्रतिरोधी किस्में इस्तेमाल करें।'] } },
}

const MAP: Record<string, keyof typeof D | 'healthy'> = {
  Apple___Apple_scab: 'Apple_scab', Apple___Black_rot: 'Black_rot_apple', Apple___Cedar_apple_rust: 'Cedar_apple_rust',
  'Cherry_(including_sour)___Powdery_mildew': 'Powdery_mildew', 'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot': 'Gray_leaf_spot',
  'Corn_(maize)___Common_rust_': 'Common_rust', 'Corn_(maize)___Northern_Leaf_Blight': 'Northern_leaf_blight',
  Grape___Black_rot: 'Black_rot_grape', 'Grape___Esca_(Black_Measles)': 'Esca', 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)': 'Leaf_blight_grape',
  'Orange___Haunglongbing_(Citrus_greening)': 'HLB', Peach___Bacterial_spot: 'Bacterial_spot', 'Pepper,_bell___Bacterial_spot': 'Bacterial_spot',
  Potato___Early_blight: 'Early_blight', Potato___Late_blight: 'Late_blight', Squash___Powdery_mildew: 'Powdery_mildew',
  Strawberry___Leaf_scorch: 'Leaf_scorch', Tomato___Bacterial_spot: 'Bacterial_spot', Tomato___Early_blight: 'Early_blight',
  Tomato___Late_blight: 'Late_blight', Tomato___Leaf_Mold: 'Leaf_mold', Tomato___Septoria_leaf_spot: 'Septoria',
  'Tomato___Spider_mites Two-spotted_spider_mite': 'Spider_mites', Tomato___Target_Spot: 'Target_spot',
  Tomato___Tomato_Yellow_Leaf_Curl_Virus: 'TYLCV', Tomato___Tomato_mosaic_virus: 'Mosaic',
}

export function info(cls: string): Info {
  const [cropKey] = cls.split('___')
  const crop = CROPS[cropKey] ?? { en: cropKey, hi: cropKey }
  const key = MAP[cls]
  if (!key || cls.endsWith('___healthy')) {
    return { crop, healthy: true, name: { en: 'Healthy', hi: 'स्वस्थ' } }
  }
  return { crop, ...D[key as keyof typeof D] }
}

export const HELP = {
  en: 'For medicines and doses, ask your nearest Krishi Vigyan Kendra (KVK) or call the Kisan Call Centre on 1800-180-1551 (free, 6 am–10 pm).',
  hi: 'दवा और मात्रा के लिए नज़दीकी कृषि विज्ञान केंद्र (KVK) से पूछें या किसान कॉल सेंटर 1800-180-1551 (निःशुल्क, सुबह 6 से रात 10 बजे) पर कॉल करें।',
}
