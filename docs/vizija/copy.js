const words={
sr:['Počni obilazak','Dalje','Od početka','O projektu','Pogledaj podatke','Istraži','Povratak','Povuci za rotaciju · Točkić za zum','Sadržaj','Jezik','Promeni temu','Ceo ekran','Vrati kameru','Približi','Udalji','Prethodni čin','Sledeći čin','Zatvori','Kretanje','Povuci za rotaciju. Pomeri kadar desnim tasterom miša ili sa dva prsta. Približi točkićem ili širenjem prstiju. WASD pomera kameru, strelice vode kroz priču, T menja temu, Esc vraća prikaz.','Površina','Stanice','Veze','Izaberi oznaku ili pomeri kameru','Presek','Stilizovan grad. Položaji uzoraka i stanica su iz BEOPS-a. Zgrade, mostovi i putanje su ilustracije.','Prosek leta','Izaberi prelet','Grad nije moguće prikazati u WebGL-u. Dostupan je jednostavniji prikaz.','Jezik prezentacije','Oznake prikazuju procenu temperature površine, a ne vazduha.','Jun–avgust','Razlika','Referentne stanice','Izvori vesti','Prihvaćeno','Odbijeno','Projekcije','Tačne','Planovi','Granice','Promene koda','Uzorci','Zelenilo','Više o BEOPS-u'],
en:['Start tour','Next','Start over','About','View data','Explore','Return','Drag to orbit · Scroll to zoom','Chapters','Language','Switch theme','Fullscreen','Reset camera','Zoom in','Zoom out','Previous chapter','Next chapter','Close','Navigation','Drag to orbit. Pan with the right mouse button or two fingers. Scroll or pinch to zoom. WASD moves the camera, arrows change chapters, T changes the theme and Esc returns.','Surface','Stations','Links','Select a label or move the camera','Snapshot','Stylised city. BEOPS supplies the sample and station locations. Buildings, bridges and paths are illustrative.','Summer mean','Choose an overpass','WebGL unavailable. Simplified view.','Presentation language','Labels show estimated surface temperature, not air temperature.','June–August','Difference','Reference stations','News sources','Accepted','Rejected','Projections','Correct','Plans','Boundaries','Code commits','Samples','Vegetation','More about BEOPS'],
de:['Tour starten','Weiter','Neustart','Projekt','Daten ansehen','Erkunden','Zurück','Ziehen zum Drehen · Scrollen zum Zoomen','Kapitel','Sprache','Farbschema','Vollbild','Kamera zurücksetzen','Vergrößern','Verkleinern','Vorheriges Kapitel','Nächstes Kapitel','Schließen','Steuerung','Ziehen zum Drehen, rechte Maustaste oder zwei Finger zum Verschieben, Mausrad oder zwei Finger zum Zoomen. WASD bewegt die Kamera, Pfeiltasten wechseln das Kapitel, T wechselt das Farbschema und Esc führt zurück.','Oberfläche','Stationen','Netz','Markierung wählen oder Kamera bewegen','Stand','Stilisierte Stadt. Messorte von BEOPS. Gebäude, Brücken und Linien sind illustrativ.','Sommermittel','Überflug wählen','WebGL fehlt. Vereinfachte Ansicht.','Sprache','Geschätzte Oberflächentemperatur, keine Lufttemperatur.','Juni–August','Differenz','Referenzstationen','Nachrichtenquellen','Akzeptiert','Abgelehnt','Prognosen','Richtig','Pläne','Grenzen','Codeänderungen','Proben','Vegetation','Mehr über BEOPS'],
zh:['开始导览','下一章','重新开始','关于','查看数据','探索','返回','拖动旋转 · 滚轮缩放','章节','语言','切换主题','全屏','重置视角','放大','缩小','上一章','下一章','关闭','操作','拖动旋转，右键或双指平移，滚轮或双指缩放。WASD 移动，方向键切换章节，T 切换主题，Esc 返回。','地表','站点','连接','选择标签或移动视角','快照','示意城市。采样点和站点位置来自 BEOPS。楼宇、桥梁和路径仅作示意。','夏季均值','选择过境日期','无法使用 WebGL，显示简化视图。','演示语言','标注为估算的地表温度，并非气温。','6月至8月','温差','参考站','新闻来源','通过','拒绝','预测','正确','规划','边界','代码提交','样本','植被','了解 BEOPS']};
const story={
sr:[
['Živi grad','Grad koji|misli','Kako Beograd opaža promene, pamti ih i uči iz svojih odluka?','Novi Beograd, 20. jun 2024. Isti satelit u istom preletu beleži dve površine. Razmak od 5,97 °C najveći je u 43 letnja para. Izaberi drugi datum i uporedi ih. Snimci su javni i postoje godinama.','Landsat 8/9 · BEOPS'],
['Čula grada','Ko već|meri grad','Grad već meri sebe. BEOPS te podatke ne proizvodi: ponovo upotrebljava ono što je već javno objavljeno.','BEOPS trenutno čita 34 javna izvora u osam oblasti. Mapa sadrži 31 referentnu stanicu za vazduh. Četiri od 17 opština nemaju takvu stanicu. Prazno mesto na karti ne govori kakav je tamo vazduh.','organizam · mapa-lite · rizik-opstine'],
['Tokovi podataka','Ritam|signala','Svaki izvor nastao je odvojeno i za drugu namenu. Nova vrednost nastaje kada ih povežemo, uporedimo i proverimo.','BEOPS prati osam oblasti. Za vesti se u poslednjih 125 minuta javilo 15 od 16 izvora. Za saobraćaj je prozor 2.885 minuta. Uz svaki podatak čuvaju se tri vremena: kada je mereno, kada je objavljeno i kada je stiglo. Dolazak podatka nije vreme merenja.','organizam · kvorum'],
['Pamćenje','Tri leta,|43 preleta','Belvil je bio topliji na sva 43 preleta, u proseku za 3,72 °C. Šta u obliku, materijalu i zelenilu bloka pravi tu razliku?','Jun–avgust 2024–2026, najmanje 95% vedrog uzorka na obe lokacije. Godišnji proseci razlike su 3,96, 3,63 i 3,60 °C. Belvil je nova gusta gradnja sa vegetacijskim indeksom 0,25 i najtopliji je od 12 uzoraka. Blok 33 je modernistički blok sa indeksom 0,48. Satelit vidi površine, a ne vazduh na visini pešaka. Koliko razlike nose morfologija, materijali i zelenilo, mora da pokaže merenje na terenu.','Landsat 8/9 · BEOPS'],
['Arhitektura umova','Ko sumnja|u AI','Posmatrač uoči pojavu, Povezivač traži vezu. Sumnjalo ima jedan zadatak: da nađe gde su pogrešili.','Sumnjalo je zaseban um. Dobija tuđi komentar i iste dokaze i mora da kaže koje drugo objašnjenje podaci dopuštaju i šta je prenaglašeno. Posle njega pravila proveravaju svaku tvrdnju. Za sedam dana do 12. decembra u 12.36 UTC prošlo je 219 predloga, a odbijeno 150. Od odbijenih, 59 je napisalo samo Sumnjalo: i sumnja prolazi proveru. Pravilo može da odbije i ispravnu rečenicu, pa tačnost provere još nije izmerena.','misli-7d · tok_7d'],
['Nevidljive veze','Hlad ispod|krošnji','Košutnjak ima više zelenila i hladniju površinu. Koliko od toga nose krošnje, a koliko oblik i materijal grada?','Na 41 zajedničkom preletu razlika prema Belvilu iznosi prosečno 9,14 °C. Vegetacijski indeks NDVI ulazi i u proračun temperature, pa deo razlike nosi sama pretpostavka. Poređenje otvara pitanje mikroklime. Ono ne dokazuje koliko drveće hladi.','toplota_blokovi · Landsat 8/9'],
['Predviđanje i sumnja','Dovoljno|tačno','Od 786 projekcija, 589 je označeno kao tačno. Prednost nad stalnom procenom ipak nije dokazana, i BEOPS to javno kaže.','Od 11. novembra do 11. decembra 2026. Brierova ocena je 0,190. U odnosu na učestalost ishoda iz istog uzorka, BSS je −0,013, što se ne razlikuje od nule. Za kišu je veština pozitivna (+0,20), za temperaturu negativna (−0,42). Jedan model dao je 749 projekcija. Prognoza čestica PM2.5 nije javno prikazana, jer njena veština (−0,268) nije bolja od pretpostavke da će sutra biti kao danas.','BEOPS · Brier Skill Score · ne-zna'],
['Razvoj Beopsa','Od zapisa|do provere','U septembru je prvi zadatak bio da sačuvamo poreklo podatka. U decembru poredimo tri leta.','Između 5. septembra i 12. decembra 2026. zabeležena su 852 komita. U novembru je prikazan prvi 3D obilazak. Danas se za svaki par može otvoriti konkretan datum.','BEOPS · 05.09.–12.12.2026'],
['Planovi i prostor','Gde je|granica','Temperatura, zelenilo i obuhvat plana na istoj karti pokazali bi gde je regeneracija najpreča. Treći sloj još nemamo.','Primer: Belvil. Prvi sloj je letnja temperatura površine, 43,04 °C, najviša od 12 uzoraka. Drugi je vegetacijski indeks, 0,25. Treći bi bio obuhvat urbanističkog plana. BEOPS prati 23 plana i 11 aktivnih javnih uvida, ali 15 planova nosi tačku opštine, sedam tačku naselja, a jedan nema lokaciju. Nijedan nema granicu. Isti broj bloka u dva izvora nije dovoljan za povezivanje. Kada treći sloj dobije zvaničnu granicu, preklapanje može da pokaže prioritetne zone dok javni uvid još traje.','planovi · toplota_blokovi · BEOPS'],
['Grad koji uči','Sledećeg|leta','Od podataka do saznanja, od odluke do redizajna. Ko će se vratiti da izmeri da li je ljudima bolje?','Prva dva koraka imamo: postojeće podatke i proverena saznanja. Prostorna odluka, redizajn i bolji kvalitet života tek treba da se dokažu. Predlog ogleda: pre sadnje drvoreda izabrati sličnu ulicu bez intervencije. U obe ulice pratiti temperaturu površine i vazduha, senku i iskustva pešaka. Ponoviti merenja u sličnim uslovima i objaviti i neuspeh.','Predlog istraživanja']
],
en:[
['The living city','The thinking|city','How can Belgrade sense change, remember it and learn from its decisions?','New Belgrade, 20 June 2024. Two surfaces in one overpass. The gap of 5.97 °C is the largest in 43 summer pairs. Pick another date to compare. The images are public and have existed for years.','Landsat 8/9 · BEOPS'],
['The senses','Who already|measures','The city already measures itself. BEOPS does not produce these data: it reuses what has already been published.','BEOPS currently reads 34 public sources across eight domains. The map lists 31 reference air-quality stations. Four of 17 municipalities have none. A blank area tells us nothing about its air quality.','organizam · mapa-lite · rizik-opstine'],
['Data streams','A pulse of|its own','Each source was created separately, for another purpose. New value appears once we link, compare and verify them.','BEOPS tracks eight domains. Fifteen of 16 news sources reported within 125 minutes. Mobility uses 2,885 minutes. Three times are kept with every record: measured, published and received. Receipt time can differ from measurement time.','organizam · kvorum'],
['Memory','43 passes,|three summers','Belvil was warmer on all 43 passes, by 3.72 °C on average. What in the form, materials and greenery of a block creates that gap?','June–August 2024–2026, both samples at least 95% clear. Mean gaps by year were 3.96, 3.63 and 3.60 °C. Belvil is new dense development with a vegetation index of 0.25 and the hottest of 12 samples. Blok 33 is a modernist block with an index of 0.48. The satellite sees surfaces, not the air at pedestrian height. How much of the gap comes from morphology, materials or greenery has to be measured on site.','Landsat 8/9 · BEOPS'],
['Architecture of minds','Who doubts|the AI','The Observer spots a signal, the Connector looks for a link. The Skeptic has one task: to find where they went wrong.','The Skeptic (Sumnjalo) is a separate mind. It receives another mind’s comment with the same evidence and must say which other explanation the data allow and what is overstated. Rules then check every claim. In seven days ending 12 December at 12:36 UTC, 219 proposals passed and 150 were rejected. The Skeptic itself wrote 59 of the rejected ones: doubt is checked too. A rule can reject a valid statement, so the accuracy of the check has not been measured yet.','misli-7d · tok_7d'],
['Hidden links','Beneath|the canopy','Košutnjak is greener and its surface is cooler. How much is due to the canopy, and how much to the form and materials of the city?','Over 41 shared passes the average gap to Belvil is 9.14 °C. The NDVI vegetation index also enters the temperature estimate, so part of the gap comes from the assumption itself. The comparison raises a microclimate question. It does not show how much trees cool.','toplota_blokovi · Landsat 8/9'],
['Prediction and doubt','Accurate|enough','589 of 786 projections were marked correct. Yet no advantage over a constant estimate is established, and BEOPS says so publicly.','11 November to 11 December 2026. The Brier score was 0.190. Relative to the event rate in the same sample, BSS was −0.013, indistinguishable from zero. Skill is positive for rain (+0.20) and negative for temperature (−0.42). One model supplied 749 projections. The PM2.5 forecast is not shown publicly because its skill (−0.268) does not beat the assumption that tomorrow will be like today.','BEOPS · Brier Skill Score · ne-zna'],
['Evolution of BEOPS','From records|to tests','In September we traced each record to its source. In December we compare three summers.','852 commits between 5 September and 12 December 2026. November brought the first 3D tour. Today each pair can be examined by date.','BEOPS · 05.09.–12.12.2026'],
['Plans and space','Where is|the boundary','Temperature, greenery and plan extent on one map would show where regeneration is most urgent. We do not have the third layer yet.','Example: Belvil. The first layer is summer surface temperature, 43.04 °C, the highest of 12 samples. The second is the vegetation index, 0.25. The third would be the extent of an urban plan. BEOPS tracks 23 plans and 11 open public reviews, but 15 plans carry a municipality point, seven a settlement point and one has no location. None has a boundary. A matching block number in two sources is not enough to link them. Once the third layer has an official boundary, the overlap can point to priority zones while the public review is still open.','planovi · toplota_blokovi · BEOPS'],
['The learning city','Next|summer','From data to insight, from decision to redesign. Who will return to measure whether life is better?','We have the first two steps: existing data and verified insights. The spatial decision, the redesign and a better quality of life are still to be shown. Proposed study: before planting a tree line, choose a comparable street without the intervention. Track surface and air temperature, shade and pedestrian experience on both streets. Repeat under similar conditions and publish failures too.','Research proposal']
]};
const more={
de:[
['Lebendige Stadt','Die denkende|Stadt','Wie kann Belgrad Veränderungen wahrnehmen, speichern und aus Entscheidungen lernen?','20. Juni 2024. Zwei Flächen beim selben Überflug. 5,97 °C ist der größte Unterschied unter 43 Sommerpaaren. Wähle ein anderes Datum. Die Aufnahmen sind öffentlich und existieren seit Jahren.'],
['Sinne','Wer misst|die Stadt','Die Stadt misst sich bereits selbst. BEOPS erzeugt diese Daten nicht, sondern nutzt bereits Veröffentlichtes neu.','BEOPS liest derzeit 34 öffentliche Quellen in acht Bereichen. 31 Referenzstationen für Luftqualität. Vier von 17 Gemeinden haben keine. Eine Lücke sagt nichts über die Luftqualität aus.'],
['Datenströme','Eigener|Rhythmus','Jede Quelle entstand getrennt und für einen anderen Zweck. Neuer Wert entsteht, wenn wir sie verknüpfen, vergleichen und prüfen.','Acht Bereiche. 15 von 16 Nachrichtenquellen meldeten sich in 125 Minuten. Für Verkehr gelten 2.885 Minuten. Zu jedem Datensatz werden drei Zeiten gespeichert: Messung, Veröffentlichung und Empfang. Empfangszeit und Messzeit können abweichen.'],
['Gedächtnis','Drei Sommer,|43 Flüge','Belvil war bei allen 43 Überflügen wärmer, im Mittel um 3,72 °C. Was an Form, Material und Grün eines Blocks erzeugt diesen Unterschied?','Juni bis August 2024–2026. Beide Flächen mindestens 95 % klar. Mittlere Differenzen 3,96, 3,63 und 3,60 °C. Belvil ist dichte Neubebauung mit Vegetationsindex 0,25 und die wärmste von zwölf Flächen. Blok 33 ist ein Block der Moderne mit Index 0,48. Der Satellit sieht Oberflächen, nicht die Luft in Fußgängerhöhe. Den Anteil von Morphologie, Material und Grün muss eine Messung vor Ort zeigen.'],
['KI-Architektur','Wer zweifelt|an der KI','Der Beobachter erkennt ein Signal, der Verknüpfer sucht den Zusammenhang. Der Zweifler hat eine Aufgabe: ihre Fehler zu finden.','Der Zweifler (Sumnjalo) ist ein eigenes Modell. Er erhält den Kommentar eines anderen Modells und dieselben Belege und muss sagen, welche andere Erklärung die Daten zulassen und was überbetont ist. Danach prüfen Regeln jede Aussage. Sieben Tage bis 12. Dezember, 12.36 UTC: 219 akzeptiert, 150 abgelehnt. 59 der abgelehnten Aussagen stammen vom Zweifler selbst: Auch der Zweifel wird geprüft. Regeln können richtige Aussagen ablehnen. Die Genauigkeit der Prüfung ist noch nicht gemessen.'],
['Verbindungen','Unter den|Bäumen','Košutnjak ist grüner und an der Oberfläche kühler. Wie viel bewirken die Bäume, wie viel Form und Material der Stadt?','41 gemeinsame Überflüge, mittlerer Abstand zu Belvil 9,14 °C. Der Vegetationsindex NDVI fließt in die Temperaturschätzung ein. Ein Teil des Abstands stammt also aus der Annahme selbst. Der Vergleich stellt eine Frage zum Mikroklima. Er belegt nicht, wie stark Bäume kühlen.'],
['Vorhersage','Genau|genug','589 von 786 Prognosen gelten als richtig. Ein Vorteil gegenüber einer konstanten Schätzung ist dennoch nicht belegt, und BEOPS sagt das öffentlich.','11. November bis 11. Dezember 2026. Brier-Wert 0,190. BSS −0,013 gegenüber der Häufigkeit derselben Stichprobe, nicht von null unterscheidbar. Für Regen ist der Wert positiv (+0,20), für Temperatur negativ (−0,42). 749 Prognosen von einem Modell. Die PM2,5-Prognose wird nicht öffentlich gezeigt, weil ihr Wert (−0,268) die Annahme „morgen wie heute“ nicht übertrifft.'],
['Entwicklung','Daten|prüfen','Im September sicherten wir Quellen. Im Dezember vergleichen wir drei Sommer.','852 Commits vom 5. September bis 12. Dezember 2026. Erste 3D-Tour im November. Heute ist jedes Paar nach Datum abrufbar.'],
['Pläne und Raum','Wo ist die|Grenze','Temperatur, Grün und Plangebiet auf einer Karte würden zeigen, wo Erneuerung am dringendsten ist. Die dritte Ebene fehlt noch.','Beispiel Belvil. Erste Ebene: Oberflächentemperatur im Sommer, 43,04 °C, die höchste von zwölf Flächen. Zweite Ebene: Vegetationsindex 0,25. Die dritte wäre das Gebiet eines städtebaulichen Plans. BEOPS verfolgt 23 Pläne und elf laufende öffentliche Auslegungen. 15 Pläne haben aber nur einen Gemeindepunkt, sieben einen Ortspunkt, einer keinen Ort. Keiner hat eine Grenze. Gleiche Blocknummern belegen keinen räumlichen Bezug. Sobald die dritte Ebene eine amtliche Grenze hat, kann die Überlagerung vorrangige Zonen zeigen, solange die Auslegung noch läuft.'],
['Lernende Stadt','Nächster|Sommer','Von Daten zur Erkenntnis, von der Entscheidung zum Umbau. Wer misst danach, ob es den Menschen besser geht?','Die ersten zwei Schritte haben wir: vorhandene Daten und geprüfte Erkenntnisse. Räumliche Entscheidung, Umbau und höhere Lebensqualität sind noch zu belegen. Vorschlag: vor der Baumpflanzung eine Vergleichsstraße wählen. Luft- und Oberflächentemperatur, Schatten und Erfahrungen in beiden Straßen erfassen. Unter ähnlichen Bedingungen wiederholen und auch Misserfolge veröffentlichen.','Forschungsvorschlag']],
zh:[
['有生命的城市','思考的|城市','贝尔格莱德如何感知变化、保留记忆并从决策中学习？','2024年6月20日，同一次过境的两处地表温差为5.97 °C，是43对样本中最大的一次。请选择其他日期比较。这些影像是公开数据，已存在多年。'],
['城市感官','谁在|测量城市','城市已经在测量自己。BEOPS 不生产这些数据，而是重新利用已经公开的数据。','BEOPS 目前读取八个领域的34个公开来源。地图上有31个空气质量参考站。17个区中有4个没有此类站点。空白不能说明空气质量。'],
['数据流','各自的|节奏','每个来源各自产生，原本另有用途。把它们关联、比较并核验之后，才产生新的价值。','八个领域。125分钟内16个新闻来源中有15个报告。交通窗口为2885分钟。每条记录保存三个时间：测量、发布和接收。接收与测量时间可能不同。'],
['记忆','三个夏季|43次过境','Belvil 在43次过境中都更热，平均高3.72 °C。街区的形态、材料和绿化中，是什么造成了这一差距？','2024至2026年6至8月，两地均至少95%晴空。逐年平均温差为3.96、3.63、3.60 °C。Belvil 是新建高密度住区，植被指数0.25，是12处样本中最热的一处。Blok 33 是现代主义街区，植被指数0.48。卫星看到的是地表，而不是行人高度的空气。形态、材料和绿化各占多少，需要实地测量来回答。'],
['智能架构','谁来质疑|AI','观察者发现信号，关联者寻找联系。质疑者只有一项任务：找出它们错在哪里。','质疑者（Sumnjalo）是独立的模型。它拿到另一模型的评论和同样的证据，必须指出数据还允许哪种解释、哪里被夸大。之后由规则检查每一条陈述。截至12月12日12时36分 UTC 的七天，219条通过，150条被拒。被拒的陈述中有59条出自质疑者本身：质疑同样要接受检查。规则也可能拒绝正确的陈述，检查本身的准确率尚未测量。'],
['隐藏的联系','树冠|之下','Košutnjak 更绿，地表也更凉。其中多少来自树冠，多少来自城市的形态和材料？','41次共同过境，与 Belvil 平均温差9.14 °C。植被指数 NDVI 也参与温度估算，因此部分差距来自假设本身。这一比较提出的是微气候问题，并不能证明树木降温多少。'],
['预测与疑问','足够|准确','786项中589项被判正确。但相对固定概率的优势并未得到证实，BEOPS 公开说明这一点。','2026年11月11日至12月11日。Brier 为0.190。与样本内事件频率相比，BSS 为−0.013，与零无法区分。降雨预测技巧为正（+0.20），气温为负（−0.42）。749项来自同一模型。PM2.5 预测不对外展示，因为其技巧（−0.268）不优于“明天与今天相同”的假设。'],
['演变','从记录|到检验','九月记录来源，十二月比较三个夏季。','2026年9月5日至12月12日共852次提交。十一月首次3D导览。现可按日期查看每对数据。'],
['规划与空间','边界|在哪里','把温度、绿化和规划范围放在同一张图上，就能看出哪里最需要更新。第三层我们还没有。','以 Belvil 为例。第一层是夏季地表温度43.04 °C，为12处样本中最高。第二层是植被指数0.25。第三层应是城市规划的范围。BEOPS 跟踪23项规划和11项正在进行的公示，但15项只有区参考点，7项只有居民点，1项没有位置，都没有边界。两个来源中街区编号相同，不足以建立空间联系。第三层有了官方边界之后，叠加可以在公示期内指出优先区域。'],
['学习的城市','明年|夏天','从数据到认识，从决策到更新。谁会回来衡量生活是否改善？','前两步已经具备：现有数据和经过核验的认识。空间决策、城市更新和更好的生活质量仍有待证明。研究建议：种树之前选一条相似的对照街道，在两条街记录地表与空气温度、阴影和行人体验，在类似条件下复测，并公布失败结果。','研究建议']]};
for(const k in more)story[k]=more[k].map((a,i)=>a.length===5?a:[...a,story.en[i][4]]);
const method={sr:'Za ova dva uzorka od 400 × 400 m BEOPS procenjuje temperaturu iz Landsat zračenja. Emisivnost zavisi od vegetacije. Najmanji razmak od 2,06 °C blizu je internog praga od 2 °C.',en:'BEOPS estimates temperature for these two 400 × 400 m samples from Landsat radiance. Emissivity depends on vegetation. The smallest gap of 2.06 °C is near the internal 2 °C threshold.',de:'BEOPS schätzt die Temperatur der beiden 400 × 400 m großen Flächen aus Landsat-Strahlung. Der Emissionsgrad hängt von der Vegetation ab. Der kleinste Abstand von 2,06 °C liegt nahe der internen Schwelle von 2 °C.',zh:'BEOPS 由 Landsat 辐射估算两处400 × 400米样本的温度。发射率依赖植被。最小温差2.06 °C接近内部阈值2 °C。'};
const front={
 "sr": [
  "GUL26 · Arhitektonski fakultet, Beograd · 14.12.2026.",
  "BEOPS –|od ponovne upotrebe urbanih podataka do redizajna grada",
  "Grad već meri sebe. Postojeće informacione resurse grada povezujemo, analiziramo i proveravamo, i tako im dajemo novu upotrebnu vrednost.",
  "Grad koji misli"
 ],
 "en": [
  "GUL26 · Faculty of Architecture, Belgrade · 14 December 2026",
  "BEOPS –|from the reuse of urban data to the redesign of the city",
  "The city already measures itself. We link, analyse and verify its existing information resources, and so give them new use value.",
  "The thinking city"
 ],
 "de": [
  "GUL26 · Fakultät für Architektur, Belgrad · 14.12.2026",
  "BEOPS –|von der Wiederverwendung städtischer Daten zum Umbau der Stadt",
  "Die Stadt misst sich bereits selbst. Wir verknüpfen, analysieren und prüfen ihre vorhandenen Informationsquellen und geben ihnen so neuen Nutzwert.",
  "Die denkende Stadt"
 ],
 "zh": [
  "GUL26 · 贝尔格莱德建筑学院 · 2026年12月14日",
  "BEOPS –|从城市数据的再利用到城市的再设计",
  "城市已经在测量自己。我们把城市现有的信息资源关联、分析并核验，赋予它们新的使用价值。",
  "思考的城市"
 ]
};
const chain={
 "sr": [
  [
   "Postojeći podaci",
   "Povezivanje",
   "Analiza",
   "Verifikacija",
   "Nova vrednost"
  ],
  [
   "Podaci",
   "Saznanja",
   "Prostorne odluke",
   "Redizajn grada",
   "Kvalitet života"
  ]
 ],
 "en": [
  [
   "Existing data",
   "Linking",
   "Analysis",
   "Verification",
   "New value"
  ],
  [
   "Data",
   "Insights",
   "Spatial decisions",
   "Urban redesign",
   "Quality of life"
  ]
 ],
 "de": [
  [
   "Vorhandene Daten",
   "Verknüpfung",
   "Analyse",
   "Prüfung",
   "Neuer Wert"
  ],
  [
   "Daten",
   "Erkenntnisse",
   "Raumentscheidungen",
   "Stadtumbau",
   "Lebensqualität"
  ]
 ],
 "zh": [
  [
   "现有数据",
   "关联",
   "分析",
   "核验",
   "新价值"
  ],
  [
   "数据",
   "认识",
   "空间决策",
   "城市更新",
   "生活质量"
  ]
 ]
};
const extra={
 "sr": {
  "roles": [
   [
    "Posmatrač",
    "uočava"
   ],
   [
    "Povezivač",
    "povezuje"
   ],
   [
    "Sumnjalo",
    "osporava"
   ]
  ],
  "stack": [
   [
    "Temperatura",
    "43,04 °C"
   ],
   [
    "Zelenilo",
    "NDVI 0,25"
   ],
   [
    "Obuhvat plana",
    "nemamo"
   ]
  ],
  "legend": "Puno: imamo danas. Okvir: tek predstoji.",
  "notes": "Beleške govornika",
  "table": "12 uzoraka · leto 2024–2026 · temperatura površine i NDVI",
  "reviews": "aktivnih javnih uvida u ovom preseku"
 },
 "en": {
  "roles": [
   [
    "Observer",
    "notices"
   ],
   [
    "Connector",
    "links"
   ],
   [
    "Skeptic",
    "challenges"
   ]
  ],
  "stack": [
   [
    "Temperature",
    "43.04 °C"
   ],
   [
    "Greenery",
    "NDVI 0.25"
   ],
   [
    "Plan extent",
    "missing"
   ]
  ],
  "legend": "Filled: available today. Outlined: still ahead.",
  "notes": "Speaker notes",
  "table": "12 samples · summers 2024–2026 · surface temperature and NDVI",
  "reviews": "open public reviews in this snapshot"
 },
 "de": {
  "roles": [
   [
    "Beobachter",
    "erkennt"
   ],
   [
    "Verknüpfer",
    "verknüpft"
   ],
   [
    "Zweifler",
    "hinterfragt"
   ]
  ],
  "stack": [
   [
    "Temperatur",
    "43,04 °C"
   ],
   [
    "Grün",
    "NDVI 0,25"
   ],
   [
    "Plangebiet",
    "fehlt"
   ]
  ],
  "legend": "Gefüllt: heute vorhanden. Umrandet: steht noch aus.",
  "notes": "Sprechernotizen",
  "table": "12 Flächen · Sommer 2024–2026 · Oberflächentemperatur und NDVI",
  "reviews": "laufende öffentliche Auslegungen in diesem Stand"
 },
 "zh": {
  "roles": [
   [
    "观察者",
    "发现"
   ],
   [
    "关联者",
    "关联"
   ],
   [
    "质疑者",
    "质疑"
   ]
  ],
  "stack": [
   [
    "温度",
    "43.04 °C"
   ],
   [
    "绿化",
    "NDVI 0.25"
   ],
   [
    "规划范围",
    "缺失"
   ]
  ],
  "legend": "实心：现已具备。空心：尚待实现。",
  "notes": "演讲备注",
  "table": "12处样本 · 2024–2026年夏季 · 地表温度与NDVI",
  "reviews": "项公示正在进行（本快照）"
 }
};
