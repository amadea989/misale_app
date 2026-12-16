"""Build content/sw/litanies.json. All three are OUR translations from the Latin (public domain) and are
placeholders until the official TEC Swahili text is supplied."""
import json, sys
OPEN = [
 ("leader","Bwana, utuhurumie."),("response","Bwana, utuhurumie."),
 ("leader","Kristo, utuhurumie."),("response","Kristo, utuhurumie."),
 ("leader","Bwana, utuhurumie."),("response","Bwana, utuhurumie."),
 ("leader","Kristo, utusikie."),("response","Kristo, utusikie."),
 ("leader","Kristo, utusikilize."),("response","Kristo, utusikilize."),
]
TRINITY = ["Mungu Baba wa mbinguni","Mungu Mwana, Mkombozi wa dunia","Mungu Roho Mtakatifu","Utatu Mtakatifu, Mungu mmoja"]
LAMB = [
 ("leader","Mwanakondoo wa Mungu, uondoaye dhambi za dunia,"),("response","utusamehe, ee Bwana."),
 ("leader","Mwanakondoo wa Mungu, uondoaye dhambi za dunia,"),("response","utusikilize, ee Bwana."),
 ("leader","Mwanakondoo wa Mungu, uondoaye dhambi za dunia,"),("response","utuhurumie."),
]
def invocations(items, resp):
    out=[]
    for t in items: out += [("leader", t), ("response", resp)]
    return out
def lines(seq): return [{"role": r, "text": t} for r, t in seq]

LORETO = ["Maria Mtakatifu","Mzazi Mtakatifu wa Mungu","Bikira Mtakatifu wa mabikira","Mama wa Kristo","Mama wa Kanisa","Mama wa huruma","Mama wa neema ya Mungu","Mama wa matumaini","Mama safi kabisa","Mama mwenye moyo safi","Mama usiye na doa","Mama usiye na kosa","Mama wa kupendeza","Mama wa ajabu","Mama wa shauri jema","Mama wa Muumba","Mama wa Mkombozi","Bikira mwenye busara","Bikira mwenye heshima","Bikira mwenye sifa","Bikira mwenye uwezo","Bikira mwenye huruma","Bikira mwaminifu","Kioo cha haki","Kiti cha hekima","Sababu ya furaha yetu","Chombo cha kiroho","Chombo cha heshima","Chombo bora cha ibada","Waridi la fumbo","Mnara wa Daudi","Mnara wa pembe ya ndovu","Nyumba ya dhahabu","Sanduku la agano","Mlango wa mbingu","Nyota ya asubuhi","Afya ya wagonjwa","Kimbilio la wakosefu","Faraja ya wahamiaji","Mfariji wa wenye huzuni","Msaada wa Wakristo","Malkia wa Malaika","Malkia wa Mababu","Malkia wa Manabii","Malkia wa Mitume","Malkia wa Mashahidi","Malkia wa Waungama","Malkia wa Mabikira","Malkia wa Watakatifu wote","Malkia uliyekingiwa dhambi ya asili","Malkia uliyepalizwa mbinguni","Malkia wa Rozari Takatifu","Malkia wa familia","Malkia wa amani"]
JOSEPH = ["Maria Mtakatifu","Mtakatifu Yosefu","Mzao bora wa Daudi","Mwanga wa Mababu","Mume wa Mzazi wa Mungu","Mlinzi wa Mkombozi","Mlinzi safi wa Bikira","Mlezi wa Mwana wa Mungu","Mtetezi mwangalifu wa Kristo","Mtumishi wa Kristo","Mhudumu wa wokovu","Kiongozi wa Familia Takatifu","Yosefu mwenye haki kabisa","Yosefu msafi kabisa","Yosefu mwenye busara kabisa","Yosefu hodari kabisa","Yosefu mtiifu kabisa","Yosefu mwaminifu kabisa","Kioo cha uvumilivu","Mpenda umaskini","Kielelezo cha wafanyakazi","Fahari ya maisha ya nyumbani","Mlinzi wa mabikira","Tegemeo la familia","Msaada katika shida","Faraja ya wenye taabu","Tumaini la wagonjwa","Msimamizi wa walio uhamishoni","Msimamizi wa wanaoteseka","Msimamizi wa maskini","Msimamizi wa wanaokufa","Kitisho cha mashetani","Mlinzi wa Kanisa Takatifu"]
HEART = ["Mwana wa Baba wa milele","uliyeumbwa na Roho Mtakatifu tumboni mwa Bikira Mama","uliyeungana kabisa na Neno wa Mungu","wenye utukufu usio na mipaka","hekalu takatifu la Mungu","hema la Aliye juu","nyumba ya Mungu na mlango wa mbingu","tanuru liwakalo la mapendo","chemchemi ya haki na mapendo","uliyejaa wema na upendo","kilindi cha fadhila zote","unaostahili sifa zote","mfalme na kitovu cha mioyo yote","ndani yako mna hazina zote za hekima na elimu","ndani yako unakaa utimilifu wote wa Umungu","ambaye Baba amependezwa nawe","ambaye kwa utimilifu wako sisi sote tumepokea","tamaa ya milima ya milele","mvumilivu na mwingi wa huruma","mkarimu kwa wote wakuombao","chemchemi ya uzima na utakatifu","kipatanisho cha dhambi zetu","uliyeshibishwa matukano","uliyepondwa kwa ajili ya maovu yetu","uliyetii hata kufa","uliyetobolewa kwa mkuki","chemchemi ya faraja yote","uzima wetu na ufufuko wetu","amani yetu na upatanisho wetu","sadaka ya wakosefu","wokovu wa wakutumainio","tumaini la wafao ndani yako","furaha ya watakatifu wote"]

def litany(id_, title, body_items, resp, ending, note, seasons=None, extra=None):
    seq = OPEN + invocations(TRINITY, "utuhurumie.") + invocations(body_items, resp) + LAMB + ending
    d = {"id": id_, "category": "litany", "title": title, "lines": lines(seq), "verification": "placeholder", "source": "Our translation from the approved Latin text (public domain).", "note": note}
    if extra: d.update(extra)
    return d

out = {"lang":"sw","about":"Litanies approved for public use. All three are our own Swahili translations from the Latin, marked placeholder: replace with the TEC texts. Each invocation is a leader line followed by the people's response.","prayers":[
 litany("litania-ya-bikira-maria","Litania ya Bikira Maria (Loreto)", LORETO, "utuombee.",
   [("leader","Utuombee, Mzazi Mtakatifu wa Mungu."),("response","Tujaliwe ahadi za Kristo."),("rubric","Tuombe."),
    ("leader","Ee Bwana Mungu, tunakuomba utujalie sisi watumishi wako afya ya roho na mwili daima; na kwa maombezi matukufu ya Bikira Maria daima, tuokolewe na huzuni ya sasa na tufurahie furaha ya milele. Kwa njia ya Kristo Bwana wetu."),("response","Amina.")],
   "Includes the 2020 additions: Mama wa huruma, Mama wa matumaini, Faraja ya wahamiaji.", extra={"months":[5,10]}),
 litany("litania-ya-mt-yosefu","Litania ya Mtakatifu Yosefu", JOSEPH, "utuombee.",
   [("leader","Alimweka kuwa bwana wa nyumba yake."),("response","Na mkuu wa mali yake yote."),("rubric","Tuombe."),
    ("leader","Ee Mungu, kwa maongozi yako yasiyoelezeka ulimchagua Mtakatifu Yosefu awe mume wa Mama yako mtakatifu kabisa; utujalie, tunakuomba, sisi tunaomheshimu duniani kama mlinzi wetu, tustahili kuwa naye mbinguni kama mwombezi wetu. Unayeishi na kutawala milele na milele."),("response","Amina.")],
   "Includes the 2021 additions (Mlinzi wa Mkombozi, Mtumishi wa Kristo, Mhudumu wa wokovu, Msaada katika shida, Msimamizi wa walio uhamishoni, wa wanaoteseka, wa maskini).", extra={"months":[3]}),
 litany("litania-ya-moyo-mtakatifu","Litania ya Moyo Mtakatifu wa Yesu", ["Moyo wa Yesu, " + h for h in HEART], "utuhurumie.",
   [("leader","Yesu, mpole na mnyenyekevu wa moyo."),("response","Ufanye mioyo yetu ifanane na Moyo wako."),("rubric","Tuombe."),
    ("leader","Ee Mungu mwenyezi wa milele, uutazame Moyo wa Mwanao mpendwa, na sifa na malipizi anayokutolea kwa niaba ya wakosefu; nawe kwa wema wako uwasamehe wanaoomba huruma yako, kwa jina la Mwanao huyo Yesu Kristo, anayeishi na kutawala pamoja nawe milele na milele."),("response","Amina.")],
   "33 invocations as approved by Leo XIII (1899).", extra={"months":[6]}),
]}
json.dump(out, open(sys.argv[1],"w"), ensure_ascii=False, indent=1)
print({p["id"]: len(p["lines"]) for p in out["prayers"]})
